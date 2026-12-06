import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/context/useAuth';
import { useToday } from '@/features/today/hooks/useToday';
import TodayHeader from '@/features/today/components/TodayHeader';
import NextPrayerCard from '@/features/today/components/NextPrayerCard';
import { ErrorState } from '@/shared/components/ErrorState';

export default function HomePage() {
  const { user } = useAuth();
  const { data, isPending, isError, error, refetch } = useToday();
  const { i18n } = useTranslation();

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
        <div className="space-y-2">
          <div className="h-8 w-36 animate-pulse rounded-lg bg-[#11302a]" />
          <div className="h-4 w-64 animate-pulse rounded bg-[#11302a]" />
        </div>
        <div className="h-56 animate-pulse rounded-3xl border border-[#21463c] bg-[#11302a]" />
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
            void refetch();
          }}
        />
      </main>
    );
  }

  if (!data) return null;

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
                void refetch();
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
    </main>
  );
}
