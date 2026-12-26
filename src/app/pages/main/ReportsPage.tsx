import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import {
  BookOpen,
  CalendarCheck,
  MoonStar,
  Sparkles,
  Users,
  BookOpenCheck,
  CalendarPlus,
  CalendarX,
  Sun,
  Sunset,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts';

import { useReport } from '@/features/reports/hooks/useReport';
import type { ReportRange } from '@/features/reports/types';
import { WorshipHeatmap } from '@/features/reports/components/WorshipHeatmap';
import { useReportWorshipDays } from '@/features/reports/hooks/useReportWorshipDays';
import { useGoals } from '@/features/goals/hooks/useGoals';

import { ErrorState } from '@/shared/components/ErrorState';
import { LoadingSkeleton } from '@/shared/components/LoadingSkeleton';
import { StatCard } from '@/shared/components/StatCard';
import { Skeleton } from '@/shared/ui/skeleton';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/shared/ui/chart';

const reportRanges: ReportRange[] = ['daily', 'weekly', 'monthly'];

function ReportChartSkeleton() {
  return (
    <section className="space-y-3">
      <Skeleton className="h-6 w-40" />

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)]">
        <Skeleton className="h-[220px] w-full" />
      </div>
    </section>
  );
}

export default function ReportsPage() {
  const { t, i18n } = useTranslation();
  const quranChartConfig = {
    quranPages: { label: t('reports.pagesRead'), color: 'var(--primary-600)' },
  } satisfies ChartConfig;

  const worshipChartConfig = {
    worshipCompletion: {
      label: t('reports.worshipChart'),
      color: 'var(--primary-600)',
    },
  } satisfies ChartConfig;

  const goalsChartConfig = {
    goalsCompletion: {
      label: t('reports.goalsChart'),
      color: 'var(--gold-500)',
    },
  } satisfies ChartConfig;
  const isArabic = i18n.language.startsWith('ar');

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedRange = searchParams.get('range');

  const selectedRange: ReportRange = reportRanges.includes(requestedRange as ReportRange)
    ? (requestedRange as ReportRange)
    : 'daily';

  useEffect(() => {
    if (searchParams.get('range') !== selectedRange) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('range', selectedRange);
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, selectedRange, setSearchParams]);

  const reportQuery = useReport(selectedRange);
  const goalsQuery = useGoals();
  const report = reportQuery.data;

  const worshipQueries = useReportWorshipDays(report?.fromDay ?? 1, report?.toDay ?? 0);

  const reportDays = report
    ? Array.from(
        { length: report.toDay - report.fromDay + 1 },
        (_, index) => report.fromDay + index,
      )
    : [];

  const worshipLogs = worshipQueries.map((query) => query.data);

  const isWorshipLoading = worshipQueries.some((query) => query.isPending);
  const failedWorshipQueries = worshipQueries.filter((query) => query.isError);
  const isWorshipError = failedWorshipQueries.length > 0;

  const periodDays = selectedRange === 'daily' ? 1 : selectedRange === 'weekly' ? 7 : 30;

  const tarawihNights = worshipLogs.filter((log) => (log?.tarawihRakats ?? 0) > 0).length;

  const fastedDaysValue = `\u2066${report?.fasting.fastedDays ?? 0} / ${periodDays}\u2069`;

  const seriesPagesTotal = (report?.series ?? []).reduce(
    (sum, item) => sum + (item.quranPages ?? 0),
    0,
  );

  const displayedQuranPages =
    (report?.quran.pagesRead ?? 0) > 0 ? (report?.quran.pagesRead ?? 0) : seriesPagesTotal;

  const congregationValue = `\u2066${report?.prayers.congregationTotal ?? 0} / ${periodDays * 5}\u2069`;

  const fastingPercent =
    periodDays > 0 ? Math.round(((report?.fasting.fastedDays ?? 0) / periodDays) * 100) : 0;

  const averagePages =
    reportDays.length > 0 ? Math.round(displayedQuranPages / reportDays.length) : 0;

  const congregationPercent =
    periodDays > 0
      ? Math.round(((report?.prayers.congregationTotal ?? 0) / (periodDays * 5)) * 100)
      : 0;

  const tarawihValue = `\u2066${tarawihNights} / ${periodDays}\u2069`;

  const handleRangeChange = (range: ReportRange) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('range', range);
    setSearchParams(nextParams);
  };

  if (reportQuery.isPending) {
    return (
      <main
        className="mx-auto w-full max-w-[1280px] space-y-6 p-4 sm:p-6 lg:px-8"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <LoadingSkeleton count={4} />

        <ReportChartSkeleton />
        <ReportChartSkeleton />
        <ReportChartSkeleton />
      </main>
    );
  }

  if (reportQuery.isError || !report) {
    return (
      <main
        className="mx-auto w-full max-w-[1280px] p-4 sm:p-6 lg:px-8"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <ErrorState
          title={t('errors.errorTitle')}
          description={reportQuery.error?.message ?? t('errors.errorDescription')}
          onRetry={() => {
            void reportQuery.refetch();
          }}
        />
      </main>
    );
  }

  const hasReportData =
    report.fasting.fastedDays > 0 ||
    report.fasting.missedDays > 0 ||
    report.fasting.makeUpDays > 0 ||
    report.quran.pagesRead > 0 ||
    report.quran.khatmasCompleted > 0 ||
    report.quran.onTrackPercent > 0 ||
    report.prayers.congregationTotal > 0 ||
    report.prayers.tarawihRakats > 0 ||
    report.prayers.qiyamRakats > 0 ||
    report.prayers.nawafilRakats > 0 ||
    report.adhkar.morningDays > 0 ||
    report.adhkar.eveningDays > 0 ||
    report.adhkar.sadaqahDays > 0 ||
    report.goals.completionPercent > 0 ||
    (report.goals.best?.percent ?? 0) > 0 ||
    report.series.some(
      (item) => item.quranPages > 0 || item.worshipCompletion > 0 || item.goalsCompletion > 0,
    );

  if (!hasReportData) {
    return (
      <main
        className="mx-auto w-full max-w-[1280px] space-y-6 p-4 pb-28 sm:p-6 lg:px-8"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {t('reports.title')}
            </h1>

            <p className="text-xs text-[var(--text-muted)] sm:text-sm">{t('reports.subtitle')}</p>
          </div>

          <div
            role="tablist"
            aria-label={t('reports.title')}
            className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1 sm:w-auto sm:min-w-[260px]"
          >
            {reportRanges.map((range) => {
              const isActive = selectedRange === range;

              return (
                <button
                  key={range}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleRangeChange(range)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-[var(--primary-800)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t(`reports.${range}`)}
                </button>
              );
            })}
          </div>
        </header>

        <section className="flex flex-col items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] px-6 py-12 text-center shadow-[var(--card-shadow)]">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[var(--primary-950)] text-[var(--primary-500)]">
            <BookOpen className="size-6" />
          </div>

          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t('reports.noData')}
          </h2>

          <p className="max-w-sm text-sm text-[var(--text-muted)]">
            {t('reports.noDataDescription')}
          </p>

          <Link
            to="/worship"
            className="bg-primary text-primary-foreground rounded-lg px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--primary-600)]"
          >
            {t('reports.startTracking')}
          </Link>
        </section>
      </main>
    );
  }

  const chartAxisProps = {
    tickLine: false,
    axisLine: false,
    tickMargin: 8,
    fontSize: 11,
  };

  const showPeriodNotes = selectedRange === 'weekly' || selectedRange === 'monthly';

  return (
    <main
      className="mx-auto w-full max-w-[1280px] space-y-5 p-4 pb-28 sm:p-6 lg:px-8"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {t('reports.title')}
          </h1>

          <p className="text-xs text-[var(--text-muted)] sm:text-sm">{t('reports.subtitle')}</p>
        </div>

        <div
          role="tablist"
          aria-label={t('reports.title')}
          className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1 sm:w-auto sm:min-w-[260px]"
        >
          {reportRanges.map((range) => {
            const isActive = selectedRange === range;

            return (
              <button
                key={range}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleRangeChange(range)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  isActive
                    ? 'bg-[var(--primary-800)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(`reports.${range}`)}
              </button>
            );
          })}
        </div>
      </header>

      <div className="text-xs text-[var(--text-muted)] sm:text-sm">
        {t('reports.ramadanDay', { day: report.toDay })}
      </div>
      {/* بطاقات الإحصاءات الرئيسية */}

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {/* البطاقات الرئيسية الظاهرة في جميع الفترات */}
        <StatCard
          icon={MoonStar}
          label={t('reports.fastedDays')}
          value={fastedDaysValue}
          description={t('reports.adherencePercent', { percent: fastingPercent })}
          mobileStacked
          className="h-full min-h-[164px]"
        />

        <StatCard
          icon={BookOpen}
          label={t('reports.pagesRead')}
          value={`${displayedQuranPages} ${isArabic ? 'صفحة' : 'pages'}`}
          description={t('reports.averagePages', { pages: averagePages })}
          mobileStacked
          className="h-full min-h-[164px]"
        />

        <StatCard
          icon={Users}
          label={t('reports.congregationTotal')}
          value={congregationValue}
          description={t('reports.prayerCompletion', {
            percent: congregationPercent,
          })}
          mobileStacked
          className="h-full min-h-[164px]"
        />

        {isWorshipError ? (
          <div className="flex min-h-[164px] flex-col justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4">
            <p className="text-sm text-[var(--text-secondary)]">
              {t('errors.serverErrorDescription')}
            </p>

            <button
              type="button"
              onClick={() => {
                failedWorshipQueries.forEach((query) => {
                  void query.refetch();
                });
              }}
              className="mt-3 self-start text-sm font-medium text-[var(--gold-500)] hover:underline"
            >
              {t('common.retry')}
            </button>
          </div>
        ) : isWorshipLoading ? (
          <Skeleton className="h-[164px] w-full rounded-xl" />
        ) : (
          <StatCard
            icon={MoonStar}
            label={isArabic ? 'التراويح' : 'Tarawih'}
            value={tarawihValue}
            description={t('reports.tarawihDescription')}
            mobileStacked
            className="h-full min-h-[164px]"
            iconContainerClassName="bg-[var(--info-700)] text-[var(--info-300)] border border-[var(--info-300)]/20 flex size-10 shrink-0 items-center justify-center rounded-xl"
          />
        )}

        {/* البطاقات الإضافية الخاصة بالتقرير الشهري حسب تصميم Figma */}
        {selectedRange === 'monthly' && (
          <>
            <StatCard
              icon={CalendarX}
              label={t('reports.missedDays')}
              value={report.fasting.missedDays}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={CalendarPlus}
              label={t('reports.makeUpDays')}
              value={report.fasting.makeUpDays}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={BookOpenCheck}
              label={t('reports.khatmasCompleted')}
              value={report.quran.khatmasCompleted}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={TrendingUp}
              label={t('reports.onTrackPercent')}
              value={`${report.quran.onTrackPercent}%`}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={Target}
              label={t('reports.completionPercent')}
              value={`${report.goals.completionPercent}%`}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={Sunset}
              label={t('reports.eveningDays')}
              value={report.adhkar.eveningDays}
              mobileStacked
              className="h-full min-h-[164px]"
            />

            <StatCard
              icon={Sun}
              label={t('reports.morningDays')}
              value={report.adhkar.morningDays}
              mobileStacked
              className="h-full min-h-[164px]"
            />
          </>
        )}
      </section>

      {/* الشبكة الرئيسية: عمود خريطة الالتزام والملاحظات + عمود الرسم البياني اليومي والأهداف */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <WorshipHeatmap days={reportDays} logs={worshipLogs} isArabic={isArabic} />

          {showPeriodNotes && (
            <section
              aria-label={t('reports.monthlyInsights')}
              className="space-y-3 rounded-xl border border-[var(--gold-700)]/60 bg-[var(--gold-900)]/55 p-4 shadow-[var(--card-shadow)] sm:p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--gold-400)] sm:text-base">
                  {t('reports.monthlyInsights')}
                </h2>
                <TrendingUp className="size-4 text-[var(--gold-400)]" />
              </div>

              <div className="space-y-2.5 pt-0.5">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="size-4 shrink-0 text-[var(--gold-400)]" />

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {t('reports.monthlyPagesInsight', {
                      pages: displayedQuranPages,
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <CalendarCheck className="size-4 shrink-0 text-[var(--success-500)]" />

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                    {t('reports.monthlyFastingInsight', {
                      days: report.fasting.fastedDays,
                    })}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-5 lg:col-span-6">
          <section className="space-y-2.5">
            <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              {t('reports.quranChart')}
            </h2>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)]">
              <ChartContainer config={quranChartConfig} className="aspect-auto h-[225px] w-full">
                <BarChart data={report.series} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="var(--border-subtle)"
                    strokeOpacity={0.65}
                  />

                  <XAxis
                    dataKey="ramadanDay"
                    reversed={isArabic}
                    tickFormatter={(value: number) => String(value)}
                    {...chartAxisProps}
                  />

                  <YAxis
                    orientation={isArabic ? 'right' : 'left'}
                    allowDecimals={false}
                    width={36}
                    {...chartAxisProps}
                  />

                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(value) => t('reports.ramadanDay', { day: value })}
                      />
                    }
                  />

                  <Bar dataKey="quranPages" fill="var(--color-quranPages)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)] sm:p-5">
            <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
              {t('reports.goals')}
            </h2>

            {goalsQuery.isPending ? (
              <Skeleton className="h-20 w-full" />
            ) : goalsQuery.isError ? (
              <div className="space-y-3">
                <p className="text-sm text-[var(--text-muted)]">
                  {t('errors.serverErrorDescription')}
                </p>
                <button
                  type="button"
                  onClick={() => void goalsQuery.refetch()}
                  className="text-sm font-medium text-[var(--gold-500)] hover:underline"
                >
                  {t('common.retry')}
                </button>
              </div>
            ) : goalsQuery.data?.filter((goal) => !goal.isArchived).length ? (
              <div className="space-y-4">
                {goalsQuery.data
                  .filter((goal) => !goal.isArchived)
                  .map((goal) => {
                    const progress = Math.min(Math.max(goal.progressPercent, 0), 100);
                    const currentValue = goal.type === 'DAILY' ? goal.todayValue : goal.totalValue;

                    return (
                      <div key={goal.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">
                            {goal.title}
                          </span>

                          <span className="text-xs text-[var(--text-muted)] tabular-nums">
                            {currentValue} / {goal.targetValue} {goal.unit}
                          </span>
                        </div>

                        <div
                          className="h-1.5 overflow-hidden rounded-full bg-[var(--primary-950)]"
                          role="progressbar"
                          aria-valuenow={progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={goal.title}
                        >
                          <div
                            className="h-full rounded-full bg-[var(--gold-500)] transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        <p className="text-start text-[11px] text-[var(--text-muted)] tabular-nums">
                          {progress}%
                        </p>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] sm:text-sm">
                {t('reports.noDataDescription')}
              </p>
            )}
          </section>
        </div>
      </div>

      {report.previousSeason && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {t('reports.previousSeason')}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              icon={BookOpen}
              label={t('reports.previousPages')}
              value={report.previousSeason.pagesRead}
              mobileStacked
            />

            <StatCard
              icon={CalendarCheck}
              label={t('reports.previousFastedDays')}
              value={report.previousSeason.fastedDays}
              mobileStacked
            />
          </div>
        </section>
      )}

      {/* الصف السفلي: إنجاز الأهداف وإنجاز العبادات */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {t('reports.goalsChart')}
          </h2>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)]">
            <ChartContainer config={goalsChartConfig} className="aspect-auto h-[215px] w-full">
              <LineChart data={report.series} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  strokeOpacity={0.65}
                />

                <XAxis
                  dataKey="ramadanDay"
                  reversed={isArabic}
                  tickFormatter={(value: number) => String(value)}
                  {...chartAxisProps}
                />

                <YAxis
                  orientation={isArabic ? 'right' : 'left'}
                  domain={[0, 100]}
                  width={36}
                  {...chartAxisProps}
                />

                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => t('reports.ramadanDay', { day: value })}
                      formatter={(value) => `${value}%`}
                    />
                  }
                />

                <Line
                  type="monotone"
                  dataKey="goalsCompletion"
                  stroke="var(--color-goalsCompletion)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: 'var(--gold-500)', strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ChartContainer>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {t('reports.worshipChart')}
          </h2>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)]">
            <ChartContainer config={worshipChartConfig} className="aspect-auto h-[215px] w-full">
              <AreaChart data={report.series} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="var(--border-subtle)"
                  strokeOpacity={0.65}
                />

                <XAxis
                  dataKey="ramadanDay"
                  reversed={isArabic}
                  tickFormatter={(value: number) => String(value)}
                  {...chartAxisProps}
                />

                <YAxis
                  orientation={isArabic ? 'right' : 'left'}
                  domain={[0, 100]}
                  width={36}
                  {...chartAxisProps}
                />

                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => t('reports.ramadanDay', { day: value })}
                      formatter={(value) => `${value}%`}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="worshipCompletion"
                  stroke="var(--color-worshipCompletion)"
                  fill="var(--color-worshipCompletion)"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        </section>
      </div>
    </main>
  );
}
