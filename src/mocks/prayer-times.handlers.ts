import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { api, fail, ok } from './utils';

export const mockTimings = {
  imsak: '04:30',
  fajr: '04:45',
  sunrise: '06:10',
  dhuhr: '12:10',
  asr: '15:30',
  maghrib: '18:10',
  isha: '19:30',
};

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

function isValidDateKey(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
}

function getDateInTimeZone(timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

function getHijriDate(dateKey: string, language: string) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  const locale = language.startsWith('ar')
    ? 'ar-u-ca-islamic-umalqura-nu-latn'
    : 'en-u-ca-islamic-umalqura-nu-latn';

  try {
    const parts = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatToParts(date);

    const monthNumber = Number(
      new Intl.DateTimeFormat(locale, {
        month: 'numeric',
        timeZone: 'UTC',
      }).format(date),
    );

    return {
      day: Number(parts.find((part) => part.type === 'day')?.value ?? date.getUTCDate()),
      month: monthNumber,
      monthName: parts.find((part) => part.type === 'month')?.value ?? '',
      year: Number(parts.find((part) => part.type === 'year')?.value ?? 1448),
    };
  } catch {
    return {
      day: date.getUTCDate(),
      month: 6,
      monthName: language.startsWith('ar') ? 'جمادى الآخرة' : 'Jumada al-Thani',
      year: 1448,
    };
  }
}

function buildPrayerTimes(date: string, timeZone: string, language: string) {
  return {
    date,
    hijriDate: getHijriDate(date, language),
    timezone: timeZone,
    timings: mockTimings,
  };
}

function getRequestLanguage(request: Request): string {
  return request.headers.get('Accept-Language') ?? 'en';
}

function getRequestTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

function getAuthenticatedUserOrError(request: Request) {
  const user = getAuthenticatedUser(request);

  if (!user) {
    return {
      user: null,
      response: errorResponse(401, 'UNAUTHORIZED', 'Authentication required'),
    };
  }

  if (!user.onboardingCompleted && user.role === 'USER') {
    return {
      user: null,
      response: errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first'),
    };
  }

  return { user, response: null };
}

export const prayerTimesHandlers = [
  http.get(api('/me/prayer-times/month'), async ({ request }) => {
    await delay(450);

    const auth = getAuthenticatedUserOrError(request);

    if (!auth.user) {
      return auth.response;
    }

    const url = new URL(request.url);
    const year = Number(url.searchParams.get('year'));
    const month = Number(url.searchParams.get('month'));

    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 2200 ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid year or month');
    }

    const timeZone = getRequestTimeZone();
    const language = getRequestLanguage(request);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const monthData = Array.from({ length: daysInMonth }, (_, index) => {
      const day = String(index + 1).padStart(2, '0');
      const monthValue = String(month).padStart(2, '0');
      const date = `${year}-${monthValue}-${day}`;

      return buildPrayerTimes(date, timeZone, language);
    });

    return HttpResponse.json(ok(monthData));
  }),

  http.get(api('/me/prayer-times'), async ({ request }) => {
    await delay(350);

    const auth = getAuthenticatedUserOrError(request);

    if (!auth.user) {
      return auth.response;
    }

    const url = new URL(request.url);
    const timeZone = getRequestTimeZone();
    const requestedDate = url.searchParams.get('date') ?? getDateInTimeZone(timeZone);

    if (!isValidDateKey(requestedDate)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid prayer times date');
    }

    return HttpResponse.json(
      ok(buildPrayerTimes(requestedDate, timeZone, getRequestLanguage(request))),
    );
  }),
];
