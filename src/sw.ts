/// <reference lib="webworker" />

import { clientsClaim } from 'workbox-core';
import { precacheAndRoute } from 'workbox-precaching';

declare let self: ServiceWorkerGlobalScope;

interface PushNotificationPayload {
  title?: string;
  body?: string;
  tag?: string;
  url?: string;
  silent?: boolean;
}

clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener('push', (event: PushEvent) => {
  let payload: PushNotificationPayload = {};

  if (event.data) {
    const rawData = event.data.text();

    try {
      const parsed: unknown = JSON.parse(rawData);

      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        payload = parsed as PushNotificationPayload;
      } else {
        payload = {
          title: 'Ramadan Companion',
          body: rawData,
        };
      }
    } catch {
      payload = {
        title: 'Ramadan Companion',
        body: rawData,
      };
    }
  }

  const title = payload.title || 'Ramadan Companion';

  event.waitUntil(
    self.registration.showNotification(title, {
      body: payload.body ?? '',
      tag: payload.tag,
      dir: 'auto',
      silent: payload.silent ?? false,
      data: {
        url: payload.url ?? '/',
      },
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    }),
  );
});

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();

  const notificationUrl = event.notification.data?.url;
  let targetUrl = self.location.origin;

  if (typeof notificationUrl === 'string') {
    try {
      const target = new URL(notificationUrl, self.location.origin);

      if (target.origin === self.location.origin) {
        targetUrl = target.href;
      }
    } catch {
      // Keep the application origin as the fallback.
    }
  }

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin)) {
            const navigatedClient = await client.navigate(targetUrl);
            return (navigatedClient ?? client).focus();
          }
        }

        return self.clients.openWindow(targetUrl);
      }),
  );
});
