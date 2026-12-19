export type UserRole = 'USER' | 'ADMIN';

import type { QuranPlan, ReadingLogResponse } from '@/features/quran/types';
import type {
  CreateGoalPayload,
  Goal,
  GoalProgressEntry,
  UpdateGoalPayload,
} from '@/features/goals/types';
import type { WorshipLog } from '@/features/worship/types';

export interface MockUser {
  id: number;
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  preferredLanguage: 'ar' | 'en';
  onboardingCompleted: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export const users: MockUser[] = [
  {
    id: 1,
    fullName: 'Test User',
    email: 'user@test.com',
    password: 'Test1234',
    role: 'USER',
    preferredLanguage: 'ar',
    onboardingCompleted: false,
    createdAt: '2026-11-25T08:00:00.000Z',
    lastLoginAt: null,
  },
  {
    id: 2,
    fullName: 'Admin User',
    email: 'admin@test.com',
    password: 'Admin1234',
    role: 'ADMIN',
    preferredLanguage: 'ar',
    onboardingCompleted: true,
    createdAt: '2026-11-25T08:00:00.000Z',
    lastLoginAt: null,
  },
];

const mockFirstNames = [
  'Ahmed',
  'Omar',
  'Youssef',
  'Adam',
  'Ali',
  'Ibrahim',
  'Khalid',
  'Zayd',
  'Maryam',
  'Fatima',
  'Aisha',
  'Noor',
  'Sara',
  'Layla',
];

const mockLastNames = [
  'Hassan',
  'Mohamed',
  'Ali',
  'Ibrahim',
  'Khalil',
  'Saleh',
  'Abdullah',
  'Mahmoud',
];

users.push(
  ...Array.from({ length: 56 }, (_, index): MockUser => {
    const id = index + 3;
    const firstName = mockFirstNames[index % mockFirstNames.length];
    const lastName = mockLastNames[index % mockLastNames.length];
    const createdAt = new Date(Date.UTC(2026, 9, 1 + (index % 56), 8 + (index % 12)));

    return {
      id,
      fullName: `${firstName} ${lastName}`,
      email: `user${id}@example.com`,
      password: 'Test1234',
      role: 'USER',
      preferredLanguage: index % 2 === 0 ? 'ar' : 'en',
      onboardingCompleted: true,
      createdAt: createdAt.toISOString(),
      lastLoginAt:
        index % 5 === 0
          ? null
          : new Date(createdAt.getTime() + (index % 7) * 60 * 60 * 1000).toISOString(),
    };
  }),
);

// Access Token -> User ID
export const sessions = new Map<string, number>();
// User ID -> Quran Plan
export const quranPlans = new Map<number, QuranPlan>();
// User ID -> Reading Logs
export const quranReadingLogs = new Map<number, ReadingLogResponse['log'][]>();

// User ID -> Goals
const MOCK_GOALS_KEY = 'mock-goals';

function readMockGoals(): Map<number, Goal[]> {
  if (typeof window === 'undefined') {
    return new Map();
  }

  try {
    const storedGoals = window.sessionStorage.getItem(MOCK_GOALS_KEY);

    if (!storedGoals) {
      return new Map();
    }

    const parsedGoals = JSON.parse(storedGoals) as Record<string, Goal[]>;

    return new Map(
      Object.entries(parsedGoals).map(([userId, userGoals]) => [Number(userId), userGoals]),
    );
  } catch {
    return new Map();
  }
}

export const goals = readMockGoals();

function persistMockGoals() {
  try {
    const storedGoals = Object.fromEntries(goals.entries());

    window.sessionStorage.setItem(MOCK_GOALS_KEY, JSON.stringify(storedGoals));
  } catch {
    // Keep the mock data in memory if storage is unavailable.
  }
}

// User ID -> Goal ID -> Ramadan Day -> Progress Value
const MOCK_GOAL_PROGRESS_KEY = 'mock-goal-progress';

type MockGoalProgress = Record<string, Record<string, Record<string, number>>>;

function readMockGoalProgress(): MockGoalProgress {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const storedProgress = window.sessionStorage.getItem(MOCK_GOAL_PROGRESS_KEY);

    return storedProgress ? (JSON.parse(storedProgress) as MockGoalProgress) : {};
  } catch {
    return {};
  }
}

const mockGoalProgress = readMockGoalProgress();

function persistMockGoalProgress() {
  try {
    window.sessionStorage.setItem(MOCK_GOAL_PROGRESS_KEY, JSON.stringify(mockGoalProgress));
  } catch {
    // Keep the mock data in memory if storage is unavailable.
  }
}

export function getMockGoalProgress(userId: number, goalId: number): GoalProgressEntry[] {
  const days = mockGoalProgress[userId]?.[goalId] ?? {};

  return Object.entries(days)
    .map(([ramadanDay, value]) => ({
      ramadanDay: Number(ramadanDay),
      value,
    }))
    .sort((a, b) => a.ramadanDay - b.ramadanDay);
}

export function setMockGoalProgress(
  userId: number,
  goalId: number,
  ramadanDay: number,
  value: number,
) {
  mockGoalProgress[userId] ??= {};
  mockGoalProgress[userId][goalId] ??= {};
  mockGoalProgress[userId][goalId][ramadanDay] = value;

  persistMockGoalProgress();

  return getMockGoalProgress(userId, goalId);
}

export function updateMockGoalProgress(
  userId: number,
  goalId: number,
  ramadanDay: number,
  value: number,
): Goal | null {
  const goal = getMockGoals(userId).find((item) => item.id === goalId);

  if (!goal) {
    return null;
  }

  setMockGoalProgress(userId, goalId, ramadanDay, value);

  const progress = getMockGoalProgress(userId, goalId);
  const totalValue = progress.reduce((sum, entry) => sum + entry.value, 0);
  const todayValue = progress.find((entry) => entry.ramadanDay === ramadanDay)?.value ?? 0;
  const currentValue = goal.type === 'DAILY' ? todayValue : totalValue;

  const updatedGoal: Goal = {
    ...goal,
    todayValue,
    totalValue,
    progressPercent: Math.min(100, (currentValue / goal.targetValue) * 100),
  };

  goals.set(
    userId,
    getMockGoals(userId).map((item) => (item.id === goalId ? updatedGoal : item)),
  );

  persistMockGoals();

  return updatedGoal;
}

export function getMockGoals(userId: number) {
  return goals.get(userId) ?? [];
}

export function createMockGoal(userId: number, payload: CreateGoalPayload): Goal {
  const newGoal: Goal = {
    id: Date.now(),
    title: payload.title,
    description: payload.description ?? null,
    type: payload.type,
    unit: payload.unit,
    targetValue: payload.targetValue,
    reminderTime: payload.reminderTime ?? null,
    isArchived: false,
    todayValue: 0,
    totalValue: 0,
    progressPercent: 0,
    createdAt: new Date().toISOString(),
  };

  goals.set(userId, [...getMockGoals(userId), newGoal]);
  persistMockGoals();

  return newGoal;
}

export function updateMockGoal(userId: number, goalId: number, payload: UpdateGoalPayload) {
  const userGoals = getMockGoals(userId);
  const existingGoal = userGoals.find((goal) => goal.id === goalId);

  if (!existingGoal) {
    return null;
  }

  const updatedGoal: Goal = {
    ...existingGoal,
    ...payload,
  };

  goals.set(
    userId,
    userGoals.map((goal) => (goal.id === goalId ? updatedGoal : goal)),
  );

  persistMockGoals();

  return updatedGoal;
}

export function deleteMockGoal(userId: number, goalId: number) {
  const userGoals = getMockGoals(userId);
  const updatedGoals = userGoals.filter((goal) => goal.id !== goalId);

  if (updatedGoals.length === userGoals.length) {
    return false;
  }

  goals.set(userId, updatedGoals);
  persistMockGoals();

  return true;
}

export function getMockQuranReadingLogs(userId: number) {
  return quranReadingLogs.get(userId) ?? [];
}

// User ID -> Ramadan Day -> Worship Log
const MOCK_WORSHIP_LOGS_KEY = 'mock-worship-logs';

function readMockWorshipLogs(): Map<number, Map<number, WorshipLog>> {
  if (typeof window === 'undefined') {
    return new Map();
  }

  try {
    const storedLogs = window.sessionStorage.getItem(MOCK_WORSHIP_LOGS_KEY);

    if (!storedLogs) {
      return new Map();
    }

    const parsedLogs = JSON.parse(storedLogs) as Record<string, Record<string, WorshipLog>>;

    return new Map(
      Object.entries(parsedLogs).map(([userId, logs]) => [
        Number(userId),
        new Map(Object.entries(logs).map(([day, log]) => [Number(day), log])),
      ]),
    );
  } catch {
    return new Map();
  }
}

export const worshipLogs = readMockWorshipLogs();

export function getMockWorshipLog(userId: number, ramadanDay: number): WorshipLog {
  const userLogs = worshipLogs.get(userId);

  return (
    userLogs?.get(ramadanDay) ?? {
      ramadanDay,
      fasted: true,
      fastMissReasonId: null,
      congregationCount: 0,
      tarawihRakats: 0,
      qiyamRakats: 0,
      nawafilRakats: 0,
      morningAdhkar: false,
      eveningAdhkar: false,
      sadaqah: false,
      updatedAt: null,
    }
  );
}

export function setMockWorshipLog(userId: number, log: WorshipLog) {
  const userLogs = worshipLogs.get(userId) ?? new Map<number, WorshipLog>();

  userLogs.set(log.ramadanDay, log);
  worshipLogs.set(userId, userLogs);

  try {
    const storedLogs = Object.fromEntries(
      Array.from(worshipLogs.entries()).map(([id, logs]) => [
        id,
        Object.fromEntries(logs.entries()),
      ]),
    );

    window.sessionStorage.setItem(MOCK_WORSHIP_LOGS_KEY, JSON.stringify(storedLogs));
  } catch {
    // Keep the mock data in memory if storage is unavailable.
  }
}

export function addMockQuranReadingLog(userId: number, log: ReadingLogResponse['log']) {
  const logs = getMockQuranReadingLogs(userId);
  quranReadingLogs.set(userId, [log, ...logs]);
}

export function deleteMockQuranReadingLog(userId: number, logId: number) {
  const logs = getMockQuranReadingLogs(userId);
  const updatedLogs = logs.filter((log) => log.id !== logId);

  if (updatedLogs.length === logs.length) {
    return false;
  }

  quranReadingLogs.set(userId, updatedLogs);

  return true;
}

export function getMockQuranPlan(userId: number) {
  return quranPlans.get(userId) ?? null;
}

export function setMockQuranPlan(userId: number, plan: QuranPlan) {
  quranPlans.set(userId, plan);
}
const MOCK_ONBOARDING_STATUS_KEY = 'mock-onboarding-status';

function readMockOnboardingStatus(): Map<number, boolean> {
  if (typeof window === 'undefined') {
    return new Map();
  }

  try {
    const storedStatus = window.sessionStorage.getItem(MOCK_ONBOARDING_STATUS_KEY);

    if (!storedStatus) {
      return new Map();
    }

    const parsedStatus = JSON.parse(storedStatus) as Record<string, unknown>;

    return new Map(
      Object.entries(parsedStatus)
        .filter(([, value]) => typeof value === 'boolean')
        .map(([userId, value]) => [Number(userId), value as boolean]),
    );
  } catch {
    return new Map();
  }
}

const mockOnboardingStatus = readMockOnboardingStatus();

export function getMockOnboardingStatus(userId: number, fallback: boolean) {
  return mockOnboardingStatus.get(userId) ?? fallback;
}

export function setMockOnboardingStatus(userId: number, completed: boolean) {
  mockOnboardingStatus.set(userId, completed);

  try {
    window.sessionStorage.setItem(
      MOCK_ONBOARDING_STATUS_KEY,
      JSON.stringify(Object.fromEntries(mockOnboardingStatus)),
    );
  } catch {
    // Keep the mock status in memory if storage is unavailable.
  }
}

// Restore the fake refresh session when MSW starts after a page reload.
const MOCK_REFRESH_SESSION_KEY = 'mock-refresh-session';

interface MockRefreshSession {
  token: string;
  userId: number;
}

function readMockRefreshSession(): MockRefreshSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storedSession = window.sessionStorage.getItem(MOCK_REFRESH_SESSION_KEY);

    if (!storedSession) {
      return null;
    }

    const session = JSON.parse(storedSession) as MockRefreshSession;

    if (typeof session.token !== 'string' || typeof session.userId !== 'number') {
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

const initialRefreshSession = readMockRefreshSession();

// Refresh Token -> User ID
export const refreshTokens = new Map<string, number>(
  initialRefreshSession ? [[initialRefreshSession.token, initialRefreshSession.userId]] : [],
);

// Fake Refresh Cookie flag for MSW
export let hasRefreshCookie = Boolean(initialRefreshSession);

export function setMockRefreshSession(token: string, userId: number) {
  refreshTokens.clear();
  refreshTokens.set(token, userId);
  hasRefreshCookie = true;

  try {
    window.sessionStorage.setItem(MOCK_REFRESH_SESSION_KEY, JSON.stringify({ token, userId }));
  } catch {
    // Keep the mock session in memory if storage is unavailable.
  }
}

export function clearMockRefreshSession() {
  refreshTokens.clear();
  hasRefreshCookie = false;

  try {
    window.sessionStorage.removeItem(MOCK_REFRESH_SESSION_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export const calculationMethods = [
  { id: 1, name: 'Muslim World League' },
  { id: 2, name: 'Islamic Society of North America' },
  { id: 3, name: 'Egyptian General Authority' },
  { id: 4, name: 'Umm Al-Qura University' },
  { id: 5, name: 'University of Islamic Sciences, Karachi' },
  { id: 7, name: 'Institute of Geophysics, University of Tehran' },
  { id: 8, name: 'Gulf Region' },
  { id: 9, name: 'Kuwait' },
  { id: 10, name: 'Qatar' },
  { id: 11, name: 'Majlis Ugama Islam Singapura' },
  { id: 12, name: 'Union of Islamic Organizations of France' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' },
  { id: 14, name: 'Spiritual Administration of Muslims of Russia' },
  { id: 15, name: 'Moonsighting Committee Worldwide' },
  { id: 16, name: 'Dubai' },
];

export const fastMissReasons = [
  { id: 1, name: 'Travel' },
  { id: 2, name: 'Illness' },
  { id: 3, name: 'Excused' },
  { id: 4, name: 'Other' },
];

export const reminderTypes = [
  {
    id: 1,
    code: 'SUHOOR',
    name: 'Suhoor Reminder',
    defaultMinutesBefore: 45,
  },
  {
    id: 2,
    code: 'IFTAR',
    name: 'Iftar Reminder',
    defaultMinutesBefore: 15,
  },
  {
    id: 3,
    code: 'FAJR',
    name: 'Fajr Reminder',
    defaultMinutesBefore: 10,
  },
  {
    id: 4,
    code: 'DHUHR',
    name: 'Dhuhr Reminder',
    defaultMinutesBefore: 10,
  },
  {
    id: 5,
    code: 'ASR',
    name: 'Asr Reminder',
    defaultMinutesBefore: 10,
  },
  {
    id: 6,
    code: 'MAGHRIB',
    name: 'Maghrib Reminder',
    defaultMinutesBefore: 10,
  },
  {
    id: 7,
    code: 'ISHA',
    name: 'Isha Reminder',
    defaultMinutesBefore: 10,
  },
  {
    id: 8,
    code: 'QURAN_WIRD',
    name: 'Quran Wird Reminder',
    defaultMinutesBefore: 15,
  },
];

export const todayData = {
  gregorianDate: '2026-11-25',
  hijriDate: {
    day: 13,
    month: 6,
    monthName: 'Jumada al-Thani',
    year: 1448,
  },
  isRamadan: false,
  ramadanDay: null,
  daysUntilRamadan: null,
  season: {
    id: 1,
    hijriYear: 1448,
    startDate: '2026-11-14',
    daysCount: 30,
  },
  dua: {
    ramadanDay: 1,
    text: 'اللَّهُمَّ بَلِّغْنَا رَمَضَانَ وَأَعِنَّا فِيهِ عَلَى الصِّيَامِ وَالْقِيَامِ',
    source: 'دعاء مأثور',
  },
  nextPrayer: null,
  summary: {
    quranPagesToday: 4,
    wirdToday: 10,
    worshipDone: 3,
    worshipTotal: 5,
    goalsDone: 2,
    goalsTotal: 4,
  },
};
