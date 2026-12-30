import { delay, http, HttpResponse } from 'msw';

import type { Season } from '@/features/today/types';
import type {
  AdminReminderType,
  CreateAdminReminderTypePayload,
  UpdateAdminReminderTypePayload,
} from '@/features/admin/reminder-types/types';

import { getAuthenticatedUser } from './auth.handlers';
import {
  calculationMethods,
  getMockGoals,
  getMockOnboardingStatus,
  getMockQuranPlan,
  todayData,
  users,
  worshipLogs,
} from './db';

import { getMockUserSettings } from './settings.handlers';
import { api, fail, ok } from './utils';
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
const adminReminderTypes: AdminReminderType[] = [
  {
    id: 1,
    code: 'SUHOOR',
    nameAr: 'السحور',
    nameEn: 'Suhoor',
    defaultMinutesBefore: 45,
    isActive: true,
  },
  {
    id: 2,
    code: 'IFTAR',
    nameAr: 'الإفطار',
    nameEn: 'Iftar',
    defaultMinutesBefore: 15,
    isActive: true,
  },
  {
    id: 3,
    code: 'FAJR',
    nameAr: 'صلاة الفجر',
    nameEn: 'Fajr Prayer',
    defaultMinutesBefore: 10,
    isActive: true,
  },
  {
    id: 4,
    code: 'DHUHR',
    nameAr: 'صلاة الظهر',
    nameEn: 'Dhuhr Prayer',
    defaultMinutesBefore: 10,
    isActive: true,
  },
  {
    id: 5,
    code: 'ASR',
    nameAr: 'صلاة العصر',
    nameEn: 'Asr Prayer',
    defaultMinutesBefore: 10,
    isActive: true,
  },
  {
    id: 6,
    code: 'MAGHRIB',
    nameAr: 'صلاة المغرب',
    nameEn: 'Maghrib Prayer',
    defaultMinutesBefore: 10,
    isActive: true,
  },
  {
    id: 7,
    code: 'ISHA',
    nameAr: 'صلاة العشاء',
    nameEn: 'Isha Prayer',
    defaultMinutesBefore: 10,
    isActive: true,
  },
  {
    id: 8,
    code: 'QURAN_WIRD',
    nameAr: 'الورد القرآني',
    nameEn: 'Quran Wird',
    defaultMinutesBefore: 15,
    isActive: false,
  },
];

let nextReminderTypeId = 9;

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

const mockUserLocations = [
  { city: 'Cairo', country: 'Egypt' },
  { city: 'Istanbul', country: 'Turkey' },
  { city: 'London', country: 'United Kingdom' },
  { city: 'Kuala Lumpur', country: 'Malaysia' },
  { city: 'Dubai', country: 'United Arab Emirates' },
  { city: 'Jakarta', country: 'Indonesia' },
];

function getAdminUserLocation(userId: number) {
  const settings = getMockUserSettings(userId);

  if (settings) {
    return {
      city: settings.city,
      country: settings.country,
    };
  }

  return mockUserLocations[(userId - 1) % mockUserLocations.length]!;
}

function getAdminUserDetails(user: (typeof users)[number]) {
  const settings = getMockUserSettings(user.id);
  const location = getAdminUserLocation(user.id);
  const userWorshipLogs = worshipLogs.get(user.id);

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    ...location,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    preferredLanguage: user.preferredLanguage,
    calculationMethod: settings?.calculationMethod ?? calculationMethods[0]!.id,
    hijriAdjustment: settings?.hijriAdjustment ?? 0,
    onboardingCompleted: getMockOnboardingStatus(user.id, user.onboardingCompleted),
    stats: {
      pagesRead: getMockQuranPlan(user.id)?.totalPagesRead ?? 0,
      fastingDays: Array.from(userWorshipLogs?.values() ?? []).filter((log) => log.fasted).length,
      goals: getMockGoals(user.id).length,
    },
  };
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
  http.get(api('/admin/users'), async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const searchParams = new URL(request.url).searchParams;

    const search = searchParams.get('search')?.trim().toLocaleLowerCase() ?? '';
    const requestedPage = Number(searchParams.get('page')) || 1;
    const requestedLimit = Number(searchParams.get('limit')) || 10;

    const page = Math.max(1, Math.floor(requestedPage));
    const limit = Math.min(50, Math.max(1, Math.floor(requestedLimit)));

    const rawSort = searchParams.get('sort') ?? '-createdAt';
    const descending = rawSort.startsWith('-');
    const sortField = descending ? rawSort.slice(1) : rawSort;

    const allowedSortFields = [
      'fullName',
      'email',
      'city',
      'country',
      'createdAt',
      'lastLoginAt',
    ] as const;

    type SortField = (typeof allowedSortFields)[number];

    const sortBy: SortField = allowedSortFields.includes(sortField as SortField)
      ? (sortField as SortField)
      : 'createdAt';

    const filteredUsers = users
      .filter((user) => user.role === 'USER')
      .map((user) => getAdminUserDetails(user))
      .filter((user) => {
        if (!search) {
          return true;
        }

        return [user.fullName, user.email, user.city, user.country].some((value) =>
          value.toLocaleLowerCase().includes(search),
        );
      });

    filteredUsers.sort((first, second) => {
      const firstValue = first[sortBy];
      const secondValue = second[sortBy];

      if (firstValue === null) return 1;
      if (secondValue === null) return -1;

      const comparison =
        sortBy === 'createdAt' || sortBy === 'lastLoginAt'
          ? new Date(firstValue as string).getTime() - new Date(secondValue as string).getTime()
          : String(firstValue).localeCompare(String(secondValue));

      return descending ? -comparison : comparison;
    });

    const total = filteredUsers.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;

    return HttpResponse.json(
      ok({
        users: filteredUsers
          .slice(startIndex, startIndex + limit)
          .map(({ id, fullName, email, city, country, createdAt, lastLoginAt }) => ({
            id,
            fullName,
            email,
            city,
            country,
            createdAt,
            lastLoginAt,
          })),
        total,
        page,
        limit,
        totalPages,
      }),
    );
  }),

  http.get(api('/admin/users/:id'), async ({ request, params }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const id = Number(params.id);

    const user = users.find((item) => item.id === id && item.role === 'USER');

    if (!user) {
      const response = fail(404, 'NOT_FOUND', 'User not found');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    return HttpResponse.json(ok(getAdminUserDetails(user)));
  }),

  http.get(api('/admin/dashboard'), async ({ request }) => {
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

  http.get(api('/admin/duas'), async ({ request }) => {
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

  http.put(api('/admin/duas/:ramadanDay'), async ({ request, params }) => {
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

  http.get(api('/admin/seasons'), async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const seasons = [...adminSeasons].sort((first, second) => second.hijriYear - first.hijriYear);

    return HttpResponse.json(ok(seasons));
  }),

  http.post(api('/admin/seasons'), async ({ request }) => {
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

  http.patch(api('/admin/seasons/:id'), async ({ request, params }) => {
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

  http.delete(api('/admin/seasons/:id'), async ({ request, params }) => {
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
  http.get(api('/admin/reminder-types'), async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    return HttpResponse.json(ok(adminReminderTypes));
  }),

  http.post(api('/admin/reminder-types'), async ({ request }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const payload = (await request.json()) as CreateAdminReminderTypePayload;

    const isValid =
      typeof payload.code === 'string' &&
      /^[A-Z_]{2,20}$/.test(payload.code) &&
      typeof payload.nameAr === 'string' &&
      payload.nameAr.trim().length > 0 &&
      typeof payload.nameEn === 'string' &&
      payload.nameEn.trim().length > 0 &&
      Number.isInteger(payload.defaultMinutesBefore) &&
      payload.defaultMinutesBefore >= 0 &&
      payload.defaultMinutesBefore <= 180;

    if (!isValid) {
      const response = fail(400, 'VALIDATION_ERROR', 'Invalid reminder type data');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const codeExists = adminReminderTypes.some((item) => item.code === payload.code);

    if (codeExists) {
      const response = fail(409, 'CONFLICT', 'Reminder type code already exists', [
        { field: 'code', errors: ['Code already exists'] },
      ]);

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const reminderType: AdminReminderType = {
      id: nextReminderTypeId++,
      code: payload.code,
      nameAr: payload.nameAr.trim(),
      nameEn: payload.nameEn.trim(),
      defaultMinutesBefore: payload.defaultMinutesBefore,
      isActive: true,
    };

    adminReminderTypes.push(reminderType);

    return HttpResponse.json(ok(reminderType), { status: 201 });
  }),

  http.patch(api('/admin/reminder-types/:id'), async ({ request, params }) => {
    await delay(300);

    const authError = authorizeAdmin(request);

    if (authError) {
      return authError;
    }

    const id = Number(params.id);
    const reminderTypeIndex = adminReminderTypes.findIndex((item) => item.id === id);

    if (!Number.isInteger(id) || reminderTypeIndex === -1) {
      const response = fail(404, 'NOT_FOUND', 'Reminder type not found');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const payload = (await request.json()) as UpdateAdminReminderTypePayload;

    const isValid =
      (payload.nameAr === undefined ||
        (typeof payload.nameAr === 'string' && payload.nameAr.trim().length > 0)) &&
      (payload.nameEn === undefined ||
        (typeof payload.nameEn === 'string' && payload.nameEn.trim().length > 0)) &&
      (payload.defaultMinutesBefore === undefined ||
        (Number.isInteger(payload.defaultMinutesBefore) &&
          payload.defaultMinutesBefore >= 0 &&
          payload.defaultMinutesBefore <= 180)) &&
      (payload.isActive === undefined || typeof payload.isActive === 'boolean');

    if (!isValid) {
      const response = fail(400, 'VALIDATION_ERROR', 'Invalid reminder type data');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const currentReminderType = adminReminderTypes[reminderTypeIndex]!;

    const updatedReminderType: AdminReminderType = {
      ...currentReminderType,
      ...(payload.nameAr !== undefined && {
        nameAr: payload.nameAr.trim(),
      }),
      ...(payload.nameEn !== undefined && {
        nameEn: payload.nameEn.trim(),
      }),
      ...(payload.defaultMinutesBefore !== undefined && {
        defaultMinutesBefore: payload.defaultMinutesBefore,
      }),
      ...(payload.isActive !== undefined && {
        isActive: payload.isActive,
      }),
    };

    adminReminderTypes[reminderTypeIndex] = updatedReminderType;

    return HttpResponse.json(ok(updatedReminderType));
  }),
];
