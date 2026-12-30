import { useTranslation } from 'react-i18next';
import { BookOpen, Heart, Target } from 'lucide-react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';

import { useAuth } from '@/features/auth/context/useAuth';
import { useToday } from '@/features/today/hooks/useToday';
import TodayHeader from '@/features/today/components/TodayHeader';
import NextPrayerCard from '@/features/today/components/NextPrayerCard';
import DailyDuaCard from '@/features/today/components/DailyDuaCard';
import { ErrorState } from '@/shared/components/ErrorState';
import { StatCard } from '@/shared/components/StatCard';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: 'easeOut' as const,
    },
  },
};

function ProgressSkeleton() {
  return (
    <section
      aria-label="Loading daily progress"
      className="grid grid-cols-1 items-start gap-5 md:grid-cols-3"
    >
      <div className="h-28 animate-pulse rounded-2xl border border-[#21463c] bg-[#11302a]" />

      <div className="flex flex-col gap-5">
        <div className="h-28 animate-pulse rounded-2xl border border-[#21463c] bg-[#11302a]" />
        <div className="h-64 animate-pulse rounded-2xl border border-[#21463c] bg-[#11302a]" />
      </div>

      <div className="h-28 animate-pulse rounded-2xl border border-[#21463c] bg-[#11302a]" />
    </section>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const todayQuery = useToday();
  const { data, isPending, isError, error } = todayQuery;
  const retryToday: () => Promise<unknown> = todayQuery.refetch;
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  const isArabic = i18n.language.startsWith('ar');
  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? '';

  const formattedGregorianDate = data
    ? new Intl.DateTimeFormat(isArabic ? 'ar' : 'en', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${data.gregorianDate}T00:00:00`))
    : '';

  if (isPending) {
    return (
      <main
        className="mx-auto w-full max-w-7xl space-y-6 p-5 sm:p-8"
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <header className="space-y-2">
          <div className="h-8 w-36 animate-pulse rounded-lg bg-[#11302a]" />
          <div className="h-4 w-64 animate-pulse rounded bg-[#11302a]" />
        </header>

        <div className="h-56 animate-pulse rounded-3xl border border-[#21463c] bg-[#11302a]" />

        <ProgressSkeleton />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto w-full max-w-7xl p-5 sm:p-8" dir={isArabic ? 'rtl' : 'ltr'}>
        <ErrorState
          title={isArabic ? 'تعذر تحميل بيانات اليوم' : 'Unable to load today data'}
          description={error.message}
          onRetry={() => {
            void retryToday();
          }}
        />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="mx-auto w-full max-w-7xl p-5 sm:p-8" dir={isArabic ? 'rtl' : 'ltr'}>
        <ErrorState
          title={t('errors.serverErrorTitle')}
          description={t('errors.serverErrorDescription')}
          onRetry={() => {
            void retryToday();
          }}
        />
      </main>
    );
  }

  const { summary } = data;

  const getProgress = (done: number, total: number) =>
    total > 0 ? Math.min((done / total) * 100, 100) : 0;

  const animationProps = shouldReduceMotion
    ? {
        initial: false as const,
        animate: 'visible' as const,
      }
    : {
        initial: 'hidden' as const,
        animate: 'visible' as const,
      };

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl space-y-6 p-5 sm:p-8">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1 text-start">
          <h1 className="text-2xl font-bold text-[#f4efe1] sm:text-3xl">
            {isArabic ? 'الرئيسية' : 'Home'}
          </h1>

          <p className="text-sm text-[#afc3ba]">
            {isArabic
              ? `السلام عليكم${firstName ? ` يا ${firstName}` : ''}، تقبل الله طاعتك`
              : `Assalamu Alaikum${firstName ? ` ${firstName}` : ''}, may Allah accept your worship`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#afc3ba]">
          <span className="rounded-xl border border-[#21463c] bg-[#11302a] px-3 py-1.5 font-medium text-[#f4efe1]">
            {data.hijriDate.day} {data.hijriDate.monthName} {data.hijriDate.year}{' '}
            {isArabic ? 'هـ' : 'AH'} · {formattedGregorianDate}
          </span>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-[#2a8c69]/60 bg-gradient-to-l from-[#1f7055] via-[#16523f] to-[#11302a] p-6 shadow-[0_8px_24px_rgba(0,0,0,0.25)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 hidden -translate-x-1/2 flex-col items-center sm:flex"
        >
          <span className="h-10 w-px bg-[#d2a747]/50" />
          <span className="mt-0.5 flex size-7 items-center justify-center rounded-full border border-[#d2a747]/60 bg-[#163f33] text-xs text-[#e2be69]">
            ✦
          </span>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-between gap-8 sm:flex-row sm:items-center">
          {data.isRamadan ? (
            <NextPrayerCard
              nextPrayer={data.nextPrayer}
              onCountdownComplete={() => {
                void retryToday();
              }}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-start">
              <span className="inline-flex w-fit items-center rounded-full border border-[#2f5e51] bg-[#163f33]/85 px-3 py-0.5 text-xs font-medium text-[#e2be69]">
                {isArabic ? 'قبل رمضان' : 'Before Ramadan'}
              </span>

              <h2 className="text-xl font-bold text-[#f4efe1] sm:text-2xl">
                {isArabic ? 'رمضان لم يبدأ بعد' : 'Ramadan has not started yet'}
              </h2>

              <p className="text-sm font-medium text-[#e2be69] tabular-nums">
                {data.daysUntilRamadan !== null
                  ? isArabic
                    ? `متبقي ${data.daysUntilRamadan} يوماً على رمضان`
                    : `${data.daysUntilRamadan} days until Ramadan`
                  : isArabic
                    ? 'لم يبدأ الشهر بعد'
                    : 'Ramadan has not started'}
              </p>
            </div>
          )}

          <TodayHeader today={data} />
        </div>
      </section>

      <motion.section
        aria-label={isArabic ? 'ملخص التقدم اليومي' : 'Daily progress summary'}
        className="grid grid-cols-1 items-start gap-5 md:grid-cols-3"
        variants={containerVariants}
        {...animationProps}
      >
        <motion.div variants={cardVariants}>
          <Link to="/worship" className="block rounded-xl transition-opacity hover:opacity-90">
            <StatCard
              icon={Heart}
              label={t('navigation.worship')}
              value={`${summary.worshipDone} / ${summary.worshipTotal}`}
              progress={getProgress(summary.worshipDone, summary.worshipTotal)}
            />
          </Link>
        </motion.div>

        <div className="flex flex-col gap-5">
          <motion.div variants={cardVariants}>
            <Link to="/quran" className="block rounded-xl transition-opacity hover:opacity-90">
              <StatCard
                icon={BookOpen}
                label={t('navigation.quran')}
                value={`${summary.quranPagesToday} / ${summary.wirdToday}`}
                progress={getProgress(summary.quranPagesToday, summary.wirdToday)}
              />
            </Link>
          </motion.div>

          {data.dua && (
            <motion.div variants={cardVariants}>
              <DailyDuaCard dua={data.dua} />
            </motion.div>
          )}
        </div>

        <motion.div variants={cardVariants}>
          <Link to="/goals" className="block rounded-xl transition-opacity hover:opacity-90">
            <StatCard
              icon={Target}
              label={t('navigation.goals')}
              value={`${summary.goalsDone} / ${summary.goalsTotal}`}
              progress={getProgress(summary.goalsDone, summary.goalsTotal)}
            />
          </Link>
        </motion.div>
      </motion.section>
    </main>
  );
}
