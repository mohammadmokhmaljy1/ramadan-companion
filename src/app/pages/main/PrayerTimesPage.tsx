import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MapPin,
  Moon,
  Settings2,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';

import { getCalculationMethods } from '@/features/onboarding/api';
import { useToday } from '@/features/today/hooks/useToday';
import { ErrorState } from '@/shared/components/ErrorState';
import { Skeleton } from '@/shared/ui/skeleton';
import { ApiError } from '@/shared/api/api-error';

import { getPrayerTimesSettings } from '@/features/prayer-times/api';
import {
  useMonthlyPrayerTimes,
  usePrayerTimes,
} from '@/features/prayer-times/hooks/usePrayerTimes';
import type { PrayerTimeName, PrayerTimes } from '@/features/prayer-times/types';
import {
  formatPrayerDate,
  formatPrayerMonth,
  formatPrayerTime,
  getDateInTimeZone,
  getMonthStart,
  getTimeInTimeZone,
  parseDateKey,
  shiftDate,
  shiftMonth,
} from '@/features/prayer-times/utils';

const prayerItems: { key: PrayerTimeName }[] = [
  { key: 'imsak' },
  { key: 'fajr' },
  { key: 'sunrise' },
  { key: 'dhuhr' },
  { key: 'asr' },
  { key: 'maghrib' },
  { key: 'isha' },
];

function PrayerRowIcon({
  prayerKey,
  className,
}: {
  prayerKey: PrayerTimeName;
  className?: string;
}) {
  switch (prayerKey) {
    case 'imsak':
    case 'isha':
      return <Moon className={className} />;
    case 'fajr':
    case 'sunrise':
      return <Sunrise className={className} />;
    case 'dhuhr':
    case 'asr':
      return <Sun className={className} />;
    case 'maghrib':
      return <Sunset className={className} />;
  }
}

function getUpcomingPrayerName(
  timings: PrayerTimes['timings'],
  currentTime: string,
): PrayerTimeName {
  return (
    prayerItems.find(({ key }) => key !== 'imsak' && timings[key] > currentTime)?.key ?? 'fajr'
  );
}

function formatRemainingHms(targetTime: string, now: Date, timeZone: string): string {
  const [targetHour = 0, targetMinute = 0] = targetTime.split(':').map(Number);

  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const currentHour = Number(timeParts.find((part) => part.type === 'hour')?.value ?? 0);
  const currentMinute = Number(timeParts.find((part) => part.type === 'minute')?.value ?? 0);
  const currentSecond = Number(timeParts.find((part) => part.type === 'second')?.value ?? 0);

  const targetTotalSeconds = targetHour * 3600 + targetMinute * 60;
  const currentTotalSeconds = currentHour * 3600 + currentMinute * 60 + currentSecond;

  let diffSeconds = targetTotalSeconds - currentTotalSeconds;

  if (diffSeconds <= 0) {
    diffSeconds += 24 * 60 * 60;
  }

  const hours = String(Math.floor(diffSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(diffSeconds % 60).padStart(2, '0');

  return `${hours}:${minutes}:${seconds}`;
}

function formatDayAndMonth(dateKey: string, locale: string): string {
  const date = parseDateKey(dateKey);
  const day = date.getDate();
  const month = new Intl.DateTimeFormat(locale, {
    month: 'long',
  }).format(date);

  return `${day} ${month}`;
}

function PrayerTimesLoading() {
  return (
    <div className="space-y-2.5 rounded-2xl border border-[#22493f] bg-[#0e2d26] p-4">
      {prayerItems.map(({ key }) => (
        <div
          key={key}
          className="flex h-11 items-center justify-between rounded-xl bg-[#12362d]/60 px-4"
        >
          <Skeleton className="h-4 w-24 bg-[#1b463b]" />
          <Skeleton className="h-4 w-16 bg-[#1b463b]" />
        </div>
      ))}
    </div>
  );
}

function PrayerTimesError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { t } = useTranslation();
  const isUnavailable = error instanceof ApiError && error.code === 'PRAYER_TIMES_UNAVAILABLE';

  return (
    <ErrorState
      title={t('errors.errorTitle')}
      description={isUnavailable ? t('errors.prayerTimesUnavailable') : t('errors.generic')}
      onRetry={onRetry}
    />
  );
}

export default function PrayerTimesPage() {
  const { t, i18n } = useTranslation();
  const isArabic = (i18n.resolvedLanguage ?? i18n.language).startsWith('ar');
  const locale = isArabic ? 'ar' : 'en';

  const [selectedDate, setSelectedDate] = useState(() => getDateInTimeZone(new Date()));
  const [visibleMonth, setVisibleMonth] = useState(() =>
    getMonthStart(getDateInTimeZone(new Date())),
  );
  const [activeView, setActiveView] = useState<'today' | 'month'>('today');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const settingsQuery = useQuery({
    queryKey: ['me', 'settings'],
    queryFn: getPrayerTimesSettings,
  });

  const calculationMethodsQuery = useQuery({
    queryKey: ['calculation-methods'],
    queryFn: getCalculationMethods,
  });

  const prayerTimesQuery = usePrayerTimes(selectedDate);
  const todayQuery = useToday();

  const monthDate = parseDateKey(visibleMonth);
  const monthlyPrayerTimesQuery = useMonthlyPrayerTimes(
    monthDate.getFullYear(),
    monthDate.getMonth() + 1,
    true,
  );

  const timeZone =
    prayerTimesQuery.data?.timezone ??
    settingsQuery.data?.timezone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone ??
    'UTC';

  const todayDate = getDateInTimeZone(now, timeZone);
  const currentTime = getTimeInTimeZone(now, timeZone);

  const todayRowRef = useRef<HTMLTableRowElement>(null);

  useEffect(() => {
    if (monthlyPrayerTimesQuery.data && todayRowRef.current) {
      todayRowRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [monthlyPrayerTimesQuery.data, todayDate]);

  const calculationMethodName =
    calculationMethodsQuery.data?.find(
      (method) => method.id === settingsQuery.data?.calculationMethod,
    )?.name ?? '—';

  const cityAndCountry = settingsQuery.data
    ? [settingsQuery.data.city, settingsQuery.data.country].filter(Boolean).join(', ')
    : '—';

  const previousDayIcon = isArabic ? ChevronRight : ChevronLeft;
  const nextDayIcon = isArabic ? ChevronLeft : ChevronRight;

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setVisibleMonth(getMonthStart(date));
  };

  const apiNextPrayer = todayQuery.data?.nextPrayer;

  const nextPrayerName =
    selectedDate === todayDate && prayerTimesQuery.data
      ? apiNextPrayer && apiNextPrayer.time > currentTime
        ? apiNextPrayer.name
        : getUpcomingPrayerName(prayerTimesQuery.data.timings, currentTime)
      : undefined;

  const nextPrayerTime =
    nextPrayerName && prayerTimesQuery.data
      ? prayerTimesQuery.data.timings[nextPrayerName]
      : undefined;

  return (
    <main
      dir={isArabic ? 'rtl' : 'ltr'}
      className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:px-7 sm:py-6"
    >
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-0.5">
          <h1 className="text-xl font-bold text-[#f4efe1] sm:text-2xl">{t('prayerTimes.title')}</h1>
          <p className="text-xs text-[#9cb5aa] sm:text-sm">{t('prayerTimes.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#234b40] bg-[#0e2d26] px-3 py-1.5 text-[#dce8e2]">
            <MapPin className="size-3.5 shrink-0 text-[#d2a747]" />
            <span>{cityAndCountry}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#234b40] bg-[#0e2d26] px-3 py-1.5 text-[#dce8e2]">
            <Settings2 className="size-3.5 shrink-0 text-[#d2a747]" />
            <span>{calculationMethodName}</span>
          </span>

          <Link
            to="/settings"
            className="inline-flex items-center gap-1 rounded-full border border-[#d2a747]/45 bg-[#2d2917] px-3 py-1.5 font-medium text-[#e5be63] transition-colors hover:border-[#d2a747] hover:bg-[#3a341c]"
          >
            {t('prayerTimes.openSettings')}
          </Link>
        </div>
      </header>
      <div
        role="tablist"
        aria-label={t('prayerTimes.prayerSchedule')}
        className="flex w-full max-w-xs rounded-xl border border-[#1d4238] bg-[#0b2620] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'today'}
          onClick={() => setActiveView('today')}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeView === 'today'
              ? 'bg-[#d2a747] text-[#17251d]'
              : 'text-[#9cb5aa] hover:bg-[#12362d] hover:text-[#f4efe1]'
          }`}
        >
          {t('prayerTimes.today')}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'month'}
          onClick={() => setActiveView('month')}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            activeView === 'month'
              ? 'bg-[#d2a747] text-[#17251d]'
              : 'text-[#9cb5aa] hover:bg-[#12362d] hover:text-[#f4efe1]'
          }`}
        >
          {t('prayerTimes.month')}
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        {activeView === 'month' && (
          <section
            aria-label={t('prayerTimes.month')}
            className="order-1 flex flex-col space-y-3 rounded-2xl border border-[#1d4238] bg-[#0b2620] p-4 xl:col-span-12"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <button
                type="button"
                aria-label={t('prayerTimes.previousMonth')}
                onClick={() => setVisibleMonth(shiftMonth(visibleMonth, -1))}
                className="flex size-8 items-center justify-center rounded-lg border border-[#214a3f] bg-[#0f332b] text-[#e2be69] transition-colors hover:border-[#d2a747]/60 hover:bg-[#164238]"
              >
                {(() => {
                  const Icon = previousDayIcon;
                  return <Icon className="size-4" />;
                })()}
              </button>

              <div className="flex items-center gap-2">
                <CalendarDays className="size-4 text-[#d4aa4c]" />
                <h2 className="text-sm font-bold text-[#eef3ef] sm:text-[15px]">
                  {formatPrayerMonth(visibleMonth, locale)}
                </h2>
              </div>

              <button
                type="button"
                aria-label={t('prayerTimes.nextMonth')}
                onClick={() => setVisibleMonth(shiftMonth(visibleMonth, 1))}
                className="flex size-8 items-center justify-center rounded-lg border border-[#214a3f] bg-[#0f332b] text-[#e2be69] transition-colors hover:border-[#d2a747]/60 hover:bg-[#164238]"
              >
                {(() => {
                  const Icon = nextDayIcon;
                  return <Icon className="size-4" />;
                })()}
              </button>
            </div>

            {monthlyPrayerTimesQuery.isPending && <PrayerTimesLoading />}

            {monthlyPrayerTimesQuery.isError && (
              <PrayerTimesError
                error={monthlyPrayerTimesQuery.error}
                onRetry={() => void monthlyPrayerTimesQuery.refetch()}
              />
            )}

            {!monthlyPrayerTimesQuery.isError &&
              monthlyPrayerTimesQuery.data &&
              monthlyPrayerTimesQuery.data.length === 0 && (
                <p className="rounded-xl border border-[#1d4238] bg-[#09211b] p-6 text-center text-sm text-[#8ea99e]">
                  {t('prayerTimes.noMonthlyData')}
                </p>
              )}

            {!monthlyPrayerTimesQuery.isError &&
              monthlyPrayerTimesQuery.data &&
              monthlyPrayerTimesQuery.data.length > 0 && (
                <div className="max-h-[435px] w-full [scrollbar-width:none] overflow-auto rounded-xl border border-[#1a3c33] bg-[#0a241e] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                  <table className="w-full min-w-[650px] border-collapse text-start text-[12px]">
                    <thead className="sticky top-0 z-20 bg-[#08201a] text-[11px] font-medium text-[#7f9c90]">
                      <tr className="border-b border-[#16362e]">
                        <th className="sticky start-0 z-30 min-w-24 bg-[#08201a] px-3 py-2 text-start font-medium">
                          {t('prayerTimes.date')}
                        </th>

                        {prayerItems.map(({ key }) => (
                          <th
                            key={key}
                            className="px-2.5 py-2 text-end font-medium whitespace-nowrap"
                          >
                            {t(`prayerTimes.${key}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#14332b]">
                      {monthlyPrayerTimesQuery.data.map((day) => {
                        const isToday = day.date === todayDate;

                        return (
                          <tr
                            key={day.date}
                            ref={isToday ? todayRowRef : null}
                            onClick={() => selectDate(day.date)}
                            className={`h-[27px] cursor-pointer transition-colors ${
                              isToday
                                ? 'bg-[#173a2c] ring-1 ring-[#b59748]/80 ring-inset'
                                : 'hover:bg-[#103028]/70'
                            }`}
                          >
                            <th
                              scope="row"
                              className={`sticky start-0 z-10 min-w-24 px-3 py-1 text-start text-[11px] font-normal whitespace-nowrap ${
                                isToday
                                  ? 'bg-[#193e2f] font-semibold text-[#e6c46d]'
                                  : 'bg-[#0a241e] text-[#8ba69b]'
                              }`}
                            >
                              {formatDayAndMonth(day.date, locale)}
                            </th>

                            {prayerItems.map(({ key }) => {
                              const time = day.timings[key];
                              const isNext = isToday && nextPrayerName === key;
                              const isPast =
                                !isNext &&
                                (day.date < todayDate || (isToday && time < currentTime));

                              return (
                                <td
                                  key={key}
                                  className={`px-2.5 py-1 text-end text-[11px] whitespace-nowrap tabular-nums ${
                                    isNext
                                      ? 'font-semibold text-[#e6c46d]'
                                      : isToday
                                        ? 'font-medium text-[#dce7e1]'
                                        : 'text-[#85a196]'
                                  } ${isPast ? 'opacity-45' : ''}`}
                                >
                                  {formatPrayerTime(time, locale)}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
          </section>
        )}

        {activeView === 'today' && (
          <div className="order-2 space-y-4 xl:col-span-12">
            {prayerTimesQuery.data && nextPrayerName && nextPrayerTime && (
              <section
                aria-label={t('prayerTimes.nextPrayer')}
                className="rounded-2xl border border-[#2d6e58] bg-gradient-to-br from-[#1b614b] via-[#154c3b] to-[#0f362b] p-5 text-center shadow-[0_10px_30px_rgba(0,0,0,0.22)]"
              >
                <p className="text-xs font-medium text-[#c5e2d6]">{t('prayerTimes.nextPrayer')}</p>

                <div className="mt-2 flex items-center justify-center gap-2">
                  <Clock3 className="size-5 text-[#f2cb6b]" />
                  <h2 className="text-xl font-bold text-[#f4efe1]">
                    {t(`prayerTimes.${nextPrayerName}`)}
                  </h2>
                </div>

                <p
                  dir="ltr"
                  className="mt-3 text-3xl font-extrabold tracking-wider text-[#f2cb6b] tabular-nums"
                >
                  {formatRemainingHms(nextPrayerTime, now, timeZone)}
                </p>

                <p className="mt-2 text-xs text-[#b8d6ca]">
                  {formatPrayerTime(nextPrayerTime, locale)} ·{' '}
                  {formatPrayerTime(currentTime, locale)}
                </p>
              </section>
            )}

            <section
              aria-label={t('prayerTimes.prayerSchedule')}
              className="space-y-3 rounded-2xl border border-[#1d4238] bg-[#0b2620] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex items-center gap-2">
                  <Clock3 className="size-4 shrink-0 text-[#d4aa4c]" />
                  <div>
                    <h2 className="text-[13px] font-bold text-[#eef3ef]">
                      {t('prayerTimes.today')} · {formatPrayerDate(selectedDate, locale)}
                    </h2>

                    {prayerTimesQuery.data && (
                      <p className="text-[11px] text-[#8ba69b]">
                        {prayerTimesQuery.data.hijriDate.day}{' '}
                        {prayerTimesQuery.data.hijriDate.monthName}{' '}
                        {prayerTimesQuery.data.hijriDate.year} {isArabic ? 'هـ' : 'AH'}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={t('prayerTimes.previousDay')}
                    onClick={() => selectDate(shiftDate(selectedDate, -1))}
                    className="flex size-7 items-center justify-center rounded-lg border border-[#214a3f] bg-[#0f332b] text-[#e2be69] transition-colors hover:border-[#d2a747]/60 hover:bg-[#164238]"
                  >
                    {(() => {
                      const Icon = previousDayIcon;
                      return <Icon className="size-3.5" />;
                    })()}
                  </button>

                  <button
                    type="button"
                    onClick={() => selectDate(todayDate)}
                    disabled={selectedDate === todayDate}
                    className="h-7 rounded-lg border border-[#214a3f] bg-[#0f332b] px-2.5 text-[11px] font-semibold text-[#e2be69] transition-colors hover:border-[#d2a747]/60 hover:bg-[#164238] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {t('prayerTimes.returnToToday')}
                  </button>

                  <button
                    type="button"
                    aria-label={t('prayerTimes.nextDay')}
                    onClick={() => selectDate(shiftDate(selectedDate, 1))}
                    className="flex size-7 items-center justify-center rounded-lg border border-[#214a3f] bg-[#0f332b] text-[#e2be69] transition-colors hover:border-[#d2a747]/60 hover:bg-[#164238]"
                  >
                    {(() => {
                      const Icon = nextDayIcon;
                      return <Icon className="size-3.5" />;
                    })()}
                  </button>
                </div>
              </div>

              {prayerTimesQuery.isPending && <PrayerTimesLoading />}

              {prayerTimesQuery.isError && (
                <PrayerTimesError
                  error={prayerTimesQuery.error}
                  onRetry={() => void prayerTimesQuery.refetch()}
                />
              )}

              {!prayerTimesQuery.isError && prayerTimesQuery.data && (
                <div className="divide-y divide-[#15352d] rounded-xl border border-[#183830] bg-[#0a241e]">
                  {prayerItems.map(({ key }) => {
                    const time = prayerTimesQuery.data.timings[key];
                    const isNext = key === nextPrayerName;
                    const isPast =
                      !isNext &&
                      (selectedDate < todayDate ||
                        (selectedDate === todayDate && time < currentTime));

                    return (
                      <article
                        key={key}
                        aria-current={isNext ? 'time' : undefined}
                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                          isNext
                            ? 'my-1 rounded-xl border border-[#b59748]/85 bg-[#1b3324]'
                            : 'hover:bg-[#103028]/60'
                        } ${isPast ? 'opacity-45' : ''}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <PrayerRowIcon
                            prayerKey={key}
                            className={`size-4 shrink-0 ${
                              isNext ? 'text-[#e6c46d]' : 'text-[#87a498]'
                            }`}
                          />

                          <span
                            className={`text-[13px] font-semibold ${
                              isNext ? 'text-[#f4efe1]' : 'text-[#dce8e2]'
                            }`}
                          >
                            {t(`prayerTimes.${key}`)}
                          </span>

                          {isNext && (
                            <span className="rounded bg-[#473a1d] px-2 py-0.5 text-[10px] font-semibold text-[#e6c46d]">
                              {t('prayerTimes.nextPrayer')}
                            </span>
                          )}

                          {isPast && (
                            <span className="text-[11px] text-[#8ba69b]">
                              {t('prayerTimes.pastPrayer')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <time
                            dateTime={time}
                            className={`text-[13px] font-semibold tabular-nums ${
                              isNext ? 'text-[#e6c46d]' : 'text-[#9cb5aa]'
                            }`}
                          >
                            {formatPrayerTime(time, locale)}
                          </time>

                          <Bell
                            className={`size-3.5 shrink-0 ${
                              isNext ? 'text-[#e6c46d]' : 'text-[#7c998d]'
                            }`}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
