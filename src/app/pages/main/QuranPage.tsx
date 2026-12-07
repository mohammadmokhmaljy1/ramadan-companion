import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Minus, Plus } from 'lucide-react';

import { useQuranPlan } from '@/features/quran/hooks/useQuranPlan';
import { useCreatePlan } from '@/features/quran/hooks/useCreatePlan';
import { useToday } from '@/features/today/hooks/useToday';
import { ApiError } from '@/shared/api/api-error';
import type { QuranPlan } from '@/features/quran/types';

function ProgressRing({ progress, isArabic }: { progress: number; isArabic: boolean }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex size-36 items-center justify-center">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#21463c" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#d2a747"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-[#f4efe1]">{Math.round(progress)}%</span>
        <span className="text-xs text-[#afc3ba]">{isArabic ? 'الإنجاز' : 'Completed'}</span>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#21463c] bg-[#0a1c17]/60 p-4 text-center">
      <span className="text-xl font-bold text-[#e2be69]">{value}</span>
      <span className="text-xs text-[#afc3ba]">{label}</span>
    </div>
  );
}

function PlanOverview({ plan, isArabic }: { plan: QuranPlan; isArabic: boolean }) {
  const progress =
    plan.totalPages > 0 ? Math.min((plan.pagesRead / plan.totalPages) * 100, 100) : 0;

  return (
    <section className="mx-auto w-full max-w-2xl space-y-6 rounded-3xl border border-[#21463c] bg-[#11302a] p-6 shadow-xl sm:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-16 items-center justify-center rounded-full border border-[#d2a747]/50 bg-[#d2a747]/10">
          <BookOpen className="size-8 text-[#e2be69]" />
        </div>

        <h2 className="text-2xl font-bold text-[#f4efe1]">
          {isArabic ? 'خطة ختم القرآن' : 'Your Quran Plan'}
        </h2>

        <p className="text-sm text-[#afc3ba]">
          {isArabic
            ? `هدفك إتمام القرآن ${plan.khatmas} ${plan.khatmas === 1 ? 'مرة' : 'مرات'}`
            : `Your goal is ${plan.khatmas} Quran ${plan.khatmas === 1 ? 'completion' : 'completions'}`}
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl bg-[#0a1c17]/50 p-5">
        <ProgressRing progress={progress} isArabic={isArabic} />

        <p className="text-sm text-[#afc3ba]">
          {isArabic
            ? `${plan.pagesRead} من ${plan.totalPages} صفحة`
            : `${plan.pagesRead} of ${plan.totalPages} pages`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Stat
          label={isArabic ? 'وردك اليومي' : "Today's wird"}
          value={`${plan.dailyWird} ${isArabic ? 'صفحة' : 'pages'}`}
        />

        <Stat
          label={isArabic ? 'الصفحات المتبقية' : 'Remaining pages'}
          value={plan.remainingPages}
        />
      </div>

      <p className="text-center text-xs text-[#afc3ba]">
        {isArabic
          ? 'ابدأ بوردك اليومي واجعل القرآن رفيقك في رمضان'
          : 'Start your daily wird and keep the Quran close this Ramadan'}
      </p>
    </section>
  );
}

export default function QuranPage() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const [khatmas, setKhatmas] = useState(1);

  const planQuery = useQuranPlan();
  const todayQuery = useToday();
  const createPlan = useCreatePlan();

  const today = todayQuery.data;
  const plan = planQuery.data;

  const daysLeft =
    today?.season && today.ramadanDay !== null
      ? Math.max(0, today.season.daysCount - today.ramadanDay + 1)
      : 0;

  const totalPages = 604 * khatmas;
  const dailyWird = daysLeft > 0 ? Math.ceil(totalPages / daysLeft) : 0;

  const noActiveSeason =
    createPlan.error instanceof ApiError && createPlan.error.code === 'NO_ACTIVE_SEASON';

  const createError = noActiveSeason
    ? isArabic
      ? 'لا يوجد موسم رمضان نشط حالياً لإنشاء الخطة.'
      : 'There is no active Ramadan season to create a plan.'
    : createPlan.error
      ? createPlan.error.message
      : null;

  if (planQuery.isPending || todayQuery.isPending) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center p-6"
      >
        <div className="size-9 animate-spin rounded-full border-4 border-[#21463c] border-t-[#d2a747]" />
      </main>
    );
  }

  if (planQuery.isError || todayQuery.isError || !today) {
    return (
      <main dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl p-6">
        <div className="rounded-2xl border border-red-500/30 bg-[#11302a] p-6 text-center">
          <p className="mb-4 text-sm text-red-300">
            {isArabic ? 'تعذر تحميل بيانات خطة القرآن.' : 'Unable to load Quran plan data.'}
          </p>

          <button
            type="button"
            onClick={() => {
              void planQuery.refetch();
              void todayQuery.refetch();
            }}
            className="rounded-xl bg-[#d2a747] px-5 py-2 text-sm font-semibold text-[#0a1c17]"
          >
            {isArabic ? 'إعادة المحاولة' : 'Try again'}
          </button>
        </div>
      </main>
    );
  }

  if (plan) {
    return (
      <main
        dir={isArabic ? 'rtl' : 'ltr'}
        className="mx-auto w-full max-w-7xl space-y-6 p-5 sm:p-8"
      >
        <header>
          <h1 className="text-2xl font-bold text-[#f4efe1]">
            {isArabic ? 'القرآن الكريم' : 'The Holy Quran'}
          </h1>
        </header>

        <PlanOverview plan={plan} isArabic={isArabic} />
      </main>
    );
  }

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto w-full max-w-7xl space-y-6 p-5 sm:p-8">
      <header className="text-start">
        <h1 className="text-2xl font-bold text-[#f4efe1]">
          {isArabic ? 'القرآن الكريم' : 'The Holy Quran'}
        </h1>

        <p className="mt-2 text-sm text-[#afc3ba]">
          {isArabic
            ? 'خطط لختم القرآن الكريم خلال شهر رمضان'
            : 'Plan your Quran completion this Ramadan'}
        </p>
      </header>

      <section className="mx-auto w-full max-w-2xl space-y-7 rounded-3xl border border-[#21463c] bg-[#11302a] p-6 shadow-xl sm:p-9">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-full border border-[#d2a747]/50 bg-[#d2a747]/10">
            <BookOpen className="size-8 text-[#e2be69]" />
          </div>

          <h2 className="text-2xl font-bold text-[#f4efe1]">
            {isArabic ? 'كم ختمة تريد؟' : 'How many khatmas?'}
          </h2>

          <p className="text-sm text-[#afc3ba]">
            {isArabic
              ? 'اختر عدد مرات إتمام القرآن خلال رمضان'
              : 'Choose how many times you want to complete the Quran'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-7">
          <button
            type="button"
            aria-label={isArabic ? 'تقليل عدد الختمات' : 'Decrease khatmas'}
            disabled={khatmas <= 1}
            onClick={() => {
              setKhatmas((current) => Math.max(1, current - 1));
              createPlan.reset();
            }}
            className="flex size-12 items-center justify-center rounded-full border border-[#d2a747]/50 text-[#e2be69] transition hover:bg-[#d2a747]/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus className="size-5" />
          </button>

          <div className="min-w-24 text-center">
            <span className="block text-6xl font-bold text-[#e2be69] tabular-nums">{khatmas}</span>
            <span className="mt-1 block text-sm text-[#afc3ba]">
              {isArabic ? 'ختمة' : 'Khatmas'}
            </span>
          </div>

          <button
            type="button"
            aria-label={isArabic ? 'زيادة عدد الختمات' : 'Increase khatmas'}
            disabled={khatmas >= 10}
            onClick={() => {
              setKhatmas((current) => Math.min(10, current + 1));
              createPlan.reset();
            }}
            className="flex size-12 items-center justify-center rounded-full border border-[#d2a747]/50 text-[#e2be69] transition hover:bg-[#d2a747]/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus className="size-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label={isArabic ? 'إجمالي الصفحات' : 'Total pages'} value={totalPages} />

          <Stat label={isArabic ? 'الأيام المتبقية' : 'Days left'} value={daysLeft} />

          <Stat label={isArabic ? 'الصفحات يومياً' : 'Pages per day'} value={dailyWird} />
        </div>

        {daysLeft === 0 && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-sm text-amber-200">
            {isArabic
              ? 'لا يوجد موسم رمضان نشط حالياً لإنشاء الخطة.'
              : 'There is no active Ramadan season to create a plan.'}
          </p>
        )}

        {createError && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm text-red-300"
          >
            {createError}
          </p>
        )}

        <button
          type="button"
          disabled={createPlan.isPending || daysLeft === 0}
          onClick={() => createPlan.mutate({ khatmas })}
          className="w-full rounded-xl bg-gradient-to-r from-[#d2a747] to-[#e2be69] px-6 py-4 font-bold text-[#0a1c17] shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createPlan.isPending
            ? isArabic
              ? 'جارٍ إنشاء الخطة...'
              : 'Creating plan...'
            : isArabic
              ? 'ابدأ خطتي'
              : 'Create my plan'}
        </button>

        <p className="text-center text-xs text-[#afc3ba]">
          {isArabic
            ? 'سيتم حساب وردك اليومي تلقائياً بناءً على عدد الصفحات والأيام المتبقية.'
            : 'Your daily wird is calculated automatically based on total pages and remaining days.'}
        </p>
      </section>
    </main>
  );
}
