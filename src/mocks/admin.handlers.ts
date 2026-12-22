import { delay, http, HttpResponse } from 'msw';

import type { Season } from '@/features/today/types';

import { getAuthenticatedUser } from './auth.handlers';
import { todayData, users } from './db';
import { fail, ok } from './utils';
import { mockDuas } from './duas';

interface SeasonPayload {
  hijriYear: number;
  startDate: string;
  daysCount: 29 | 30;
}

const adminSeasons: Season[] = [
  {
    ...todayData.season,
    daysCount: todayData.season.daysCount === 29 ? 29 : 30,
  },
];

// Season ID 1 is a fixed fixture for testing SEASON_HAS_DATA.
const seasonIdsWithData = new Set([1]);

function authorizeAdmin(request: Request): Response | null {
  const user = getAuthenticatedUser(request);

  if (!user) {
    const response = fail(401, 'UNAUTHORIZED', 'Authentication required');

    return HttpResponse.json(response.body, { status: response.status });
  }

  if (user.role !== 'ADMIN') {
    const response = fail(403, 'FORBIDDEN', 'Admin access required');

    return HttpResponse.json(response.body, { status: response.status });
  }

  return null;
}

function getEndDate(startDate: string, daysCount: number): string {
  const [year = 0, month = 1, day = 1] = startDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  date.setUTCDate(date.getUTCDate() + daysCount - 1);

  return date.toISOString().slice(0, 10);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year = 0, month = 0, day = 0] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

function isValidPayload(payload: Partial<SeasonPayload>): payload is SeasonPayload {
  return (
    Number.isInteger(payload.hijriYear) &&
    typeof payload.startDate === 'string' &&
    isValidDate(payload.startDate) &&
    (payload.daysCount === 29 || payload.daysCount === 30)
  );
}

function getCurrentSeason(): Season | null {
  const today = todayData.gregorianDate;

  return (
    adminSeasons.find((season) => {
      const endDate = getEndDate(season.startDate, season.daysCount);

      return season.startDate <= today && today <= endDate;
    }) ?? null
  );
}

function getSeasonOverlapDetails(
  payload: SeasonPayload,
  excludedId?: number,
): { field: string; errors: string[] }[] {
  const payloadEndDate = getEndDate(payload.startDate, payload.daysCount);
  const details: { field: string; errors: string[] }[] = [];

  const conflicts = adminSeasons.filter((season) => {
    if (season.id === excludedId) {
      return false;
    }

    const seasonEndDate = getEndDate(season.startDate, season.daysCount);

    return (
      season.hijriYear === payload.hijriYear ||
      (payload.startDate <= seasonEndDate && season.startDate <= payloadEndDate)
    );
  });

  if (conflicts.some((season) => season.hijriYear === payload.hijriYear)) {
    details.push({
      field: 'hijriYear',
      errors: ['A season already exists for this Hijri year'],
    });
  }

  if (
    conflicts.some((season) => {
      const seasonEndDate = getEndDate(season.startDate, season.daysCount);

      return payload.startDate <= seasonEndDate && season.startDate <= payloadEndDate;
    })
  ) {
    details.push({
      field: 'startDate',
      errors: ['The season dates overlap with another season'],
    });
  }

  return details;
}

function getValidationError() {
  const response = fail(400, 'VALIDATION_ERROR', 'Invalid season data');

  return HttpResponse.json(response.body, { status: response.status });
}

export const adminHandlers = [
  http.get('/admin/dashboard', async ({ request }) => {
    await delay(400);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const regularUsers = users.filter((item) => item.role === 'USER');
    const now = new Date();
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
      currentSeason: getCurrentSeason(),
      duasFilled: mockDuas.filter((dua) => dua.textAr.trim().length > 0).length,
      duasTotal: mockDuas.length,
      signupsByDay,
    };

    return HttpResponse.json(ok(dashboard));
  }),

  http.get('/admin/duas', async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const search = new URL(request.url).searchParams.get('search')?.trim().toLocaleLowerCase();

    const filteredDuas = search
      ? mockDuas.filter((dua) =>
          [dua.textAr, dua.textEn, dua.source].some((value) =>
            value.toLocaleLowerCase().includes(search),
          ),
        )
      : mockDuas;

    return HttpResponse.json(ok(filteredDuas));
  }),

  http.put('/admin/duas/:ramadanDay', async ({ request, params }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const ramadanDay = Number(params.ramadanDay);
    const duaIndex = mockDuas.findIndex((dua) => dua.ramadanDay === ramadanDay);

    if (!Number.isInteger(ramadanDay) || duaIndex === -1) {
      const response = fail(404, 'NOT_FOUND', 'Dua not found');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const payload = (await request.json()) as {
      textAr?: unknown;
      textEn?: unknown;
      source?: unknown;
    };

    if (
      typeof payload.textAr !== 'string' ||
      !payload.textAr.trim() ||
      payload.textAr.length > 500 ||
      typeof payload.textEn !== 'string' ||
      typeof payload.source !== 'string'
    ) {
      const response = fail(400, 'VALIDATION_ERROR', 'Invalid dua data');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const updatedDua = {
      ramadanDay,
      textAr: payload.textAr.trim(),
      textEn: payload.textEn.trim(),
      source: payload.source.trim(),
    };

    mockDuas[duaIndex] = updatedDua;

    return HttpResponse.json(ok(updatedDua));
  }),

  http.get('/admin/seasons', async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const seasons = [...adminSeasons].sort((first, second) => second.hijriYear - first.hijriYear);

    return HttpResponse.json(ok(seasons));
  }),

  http.post('/admin/seasons', async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const payload = (await request.json()) as Partial<SeasonPayload>;

    if (!isValidPayload(payload)) {
      return getValidationError();
    }

    const overlapDetails = getSeasonOverlapDetails(payload);

    if (overlapDetails.length > 0) {
      const response = fail(
        409,
        'SEASON_OVERLAP',
        'Season overlaps with an existing season',
        overlapDetails,
      );

      return HttpResponse.json(response.body, { status: response.status });
    }

    const season: Season = {
      id: Math.max(0, ...adminSeasons.map((item) => item.id)) + 1,
      ...payload,
    };

    adminSeasons.push(season);

    return HttpResponse.json(ok(season), { status: 201 });
  }),

  http.patch('/admin/seasons/:id', async ({ request, params }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const id = Number(params.id);
    const seasonIndex = adminSeasons.findIndex((season) => season.id === id);

    if (seasonIndex === -1) {
      const response = fail(404, 'NOT_FOUND', 'Season not found');

      return HttpResponse.json(response.body, { status: response.status });
    }

    const payload = (await request.json()) as Partial<SeasonPayload>;

    if (!isValidPayload(payload)) {
      return getValidationError();
    }

    const overlapDetails = getSeasonOverlapDetails(payload, id);

    if (overlapDetails.length > 0) {
      const response = fail(
        409,
        'SEASON_OVERLAP',
        'Season overlaps with an existing season',
        overlapDetails,
      );

      return HttpResponse.json(response.body, { status: response.status });
    }

    const updatedSeason: Season = {
      id,
      ...payload,
    };

    adminSeasons[seasonIndex] = updatedSeason;

    return HttpResponse.json(ok(updatedSeason));
  }),

  http.delete('/admin/seasons/:id', async ({ request, params }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const id = Number(params.id);
    const seasonIndex = adminSeasons.findIndex((season) => season.id === id);

    if (seasonIndex === -1) {
      const response = fail(404, 'NOT_FOUND', 'Season not found');

      return HttpResponse.json(response.body, { status: response.status });
    }

    if (seasonIdsWithData.has(id)) {
      const response = fail(
        409,
        'SEASON_HAS_DATA',
        'This season has associated user data and cannot be deleted',
      );

      return HttpResponse.json(response.body, { status: response.status });
    }

    adminSeasons.splice(seasonIndex, 1);

    return HttpResponse.json(ok(null));
  }),
];
