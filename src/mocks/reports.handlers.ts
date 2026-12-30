import { delay, http, HttpResponse } from 'msw';

import type { Report, ReportRange } from '@/features/reports/types';

import { getAuthenticatedUser } from './auth.handlers';
import {
  getMockGoalProgress,
  getMockGoals,
  getMockQuranPlan,
  getMockQuranReadingLogs,
  worshipLogs,
} from './db';
import { fail, ok, api } from './utils';

const CURRENT_RAMADAN_DAY = 12;

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, { status });
}

function isReportRange(value: string | null): value is ReportRange {
  return value === 'daily' || value === 'weekly' || value === 'monthly';
}

function isValidDay(day: number) {
  return Number.isInteger(day) && day >= 1 && day <= 30;
}

function getRangeDays(range: ReportRange, endDay: number) {
  const startDay = range === 'daily' ? endDay : range === 'weekly' ? Math.max(1, endDay - 6) : 1;

  return Array.from({ length: endDay - startDay + 1 }, (_, index) => startDay + index);
}

function getCurrentWorshipLog(userId: number, day: number) {
  return worshipLogs.get(userId)?.get(day) ?? null;
}

function getWorshipCompletion(userId: number, day: number) {
  const log = getCurrentWorshipLog(userId, day);

  if (!log) return 0;

  const completedItems = [
    log.fasted || log.fastMissReasonId !== null,
    log.congregationCount > 0,
    log.tarawihRakats > 0,
    log.qiyamRakats > 0,
    log.nawafilRakats > 0,
    log.morningAdhkar && log.eveningAdhkar,
    log.sadaqah,
  ];

  return Math.round((completedItems.filter(Boolean).length / completedItems.length) * 100);
}

function buildReport(userId: number, range: ReportRange, endDay: number): Report {
  const days = getRangeDays(range, endDay);
  const startDay = days[0] ?? endDay;

  const userWorshipLogs = worshipLogs.get(userId);

  const savedWorshipLogs = days
    .map((day) => userWorshipLogs?.get(day))
    .filter((log) => log !== undefined);

  const quranLogs = getMockQuranReadingLogs(userId).filter(
    (log) => log.ramadanDay >= startDay && log.ramadanDay <= endDay,
  );

  const quranPlan = getMockQuranPlan(userId);

  const goals = getMockGoals(userId).filter((goal) => !goal.isArchived);

  const missedDays = savedWorshipLogs.filter((log) => !log.fasted).length;

  const fasting = {
    fastedDays: savedWorshipLogs.filter((log) => log.fasted).length,
    missedDays,
    makeUpDays: missedDays,
  };

  const quran = {
    pagesRead: quranLogs.reduce((total, log) => total + log.pagesCount, 0),
    khatmasCompleted: quranPlan?.completedKhatmas ?? 0,
    onTrackPercent: quranPlan?.progressPercent ?? 0,
  };

  const prayers = {
    congregationTotal: savedWorshipLogs.reduce((total, log) => total + log.congregationCount, 0),
    tarawihRakats: savedWorshipLogs.reduce((total, log) => total + log.tarawihRakats, 0),
    qiyamRakats: savedWorshipLogs.reduce((total, log) => total + log.qiyamRakats, 0),
    nawafilRakats: savedWorshipLogs.reduce((total, log) => total + log.nawafilRakats, 0),
  };

  const adhkar = {
    morningDays: savedWorshipLogs.filter((log) => log.morningAdhkar).length,
    eveningDays: savedWorshipLogs.filter((log) => log.eveningAdhkar).length,
    sadaqahDays: savedWorshipLogs.filter((log) => log.sadaqah).length,
  };

  const getGoalPercent = (goalId: number, day: number) => {
    const goal = goals.find((item) => item.id === goalId);

    if (!goal || goal.targetValue <= 0) return 0;

    const progress = getMockGoalProgress(userId, goalId);

    const currentValue =
      goal.type === 'DAILY'
        ? (progress.find((entry) => entry.ramadanDay === day)?.value ?? 0)
        : progress
            .filter((entry) => entry.ramadanDay <= day)
            .reduce((total, entry) => total + entry.value, 0);

    return Math.min(100, Math.round((currentValue / goal.targetValue) * 100));
  };

  const goalPercents = goals.map((goal) => ({
    title: goal.title,
    percent: getGoalPercent(goal.id, endDay),
  }));

  const goalsCompletion =
    goalPercents.length > 0
      ? Math.round(
          goalPercents.reduce((total, goal) => total + goal.percent, 0) / goalPercents.length,
        )
      : 0;

  const series = days.map((ramadanDay) => {
    const dayPages = quranLogs
      .filter((log) => log.ramadanDay === ramadanDay)
      .reduce((total, log) => total + log.pagesCount, 0);

    const dayGoalPercents = goals.map((goal) => getGoalPercent(goal.id, ramadanDay));

    return {
      ramadanDay,
      quranPages: dayPages,
      worshipCompletion: getWorshipCompletion(userId, ramadanDay),
      goalsCompletion:
        dayGoalPercents.length > 0
          ? Math.round(
              dayGoalPercents.reduce((total, percent) => total + percent, 0) /
                dayGoalPercents.length,
            )
          : 0,
    };
  });

  return {
    range,
    fromDay: startDay,
    toDay: endDay,
    fasting,
    quran,
    prayers,
    adhkar,
    goals: {
      completionPercent: goalsCompletion,
      best: goalPercents.length
        ? goalPercents.reduce((best, goal) => (goal.percent > best.percent ? goal : best))
        : null,
    },
    series,
    previousSeason: null,
  };
}

export const reportsHandlers = [
  http.get(api('/me/reports'), async ({ request }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const searchParams = new URL(request.url).searchParams;

    const rangeParam = searchParams.get('range') ?? 'daily';

    if (!isReportRange(rangeParam)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid report range');
    }

    const ramadanDayParam = searchParams.get('ramadanDay');

    const endDay = ramadanDayParam === null ? CURRENT_RAMADAN_DAY : Number(ramadanDayParam);

    if (!isValidDay(endDay)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid Ramadan day');
    }

    const report = buildReport(user.id, rangeParam, endDay);

    return HttpResponse.json(ok(report));
  }),
];
