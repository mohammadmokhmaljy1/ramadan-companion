import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { todayData, users } from './db';
import { fail, ok } from './utils';

export const adminHandlers = [
  http.get('/admin/dashboard', async ({ request }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      const response = fail(401, 'UNAUTHORIZED', 'Authentication required');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    if (user.role !== 'ADMIN') {
      const response = fail(403, 'FORBIDDEN', 'Admin access required');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const regularUsers = users.filter((item) => item.role === 'USER');
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;

    const signupsByDay = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(now);
      date.setUTCDate(date.getUTCDate() - (6 - index));

      const dateKey = date.toISOString().slice(0, 10);

      return {
        date: dateKey,
        count: regularUsers.filter((item) => item.createdAt.slice(0, 10) === dateKey).length,
      };
    });

    const dashboard = {
      usersTotal: regularUsers.length,
      newUsersThisWeek: regularUsers.filter((item) => new Date(item.createdAt).getTime() >= weekAgo)
        .length,
      activeUsersToday: regularUsers.filter((item) => item.lastLoginAt?.slice(0, 10) === today)
        .length,
      currentSeason: todayData.season,
      duasFilled: 18,
      duasTotal: 30,
      signupsByDay,
    };

    return HttpResponse.json(ok(dashboard));
  }),
];
