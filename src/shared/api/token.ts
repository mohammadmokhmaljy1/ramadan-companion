let accessToken: string | null = null;
let sessionExpiredNotified = false;

export function notifySessionExpiredOnce(): void {
  if (sessionExpiredNotified) {
    return;
  }

  sessionExpiredNotified = true;
  window.dispatchEvent(new Event('auth:session-expired'));
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;

  if (token) {
    sessionExpiredNotified = false;
  }
}

export function clearAccessToken(): void {
  accessToken = null;
}
