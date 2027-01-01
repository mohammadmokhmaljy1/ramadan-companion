import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { BookOpen, Minus, Plus, Pencil } from 'lucide-react';

import { useQuranPlan } from '@/features/quran/hooks/useQuranPlan';
import { useCreatePlan } from '@/features/quran/hooks/useCreatePlan';
import { useToday } from '@/features/today/hooks/useToday';
import { LogReadingDialog } from '@/features/quran/components/LogReadingDialog';
import { ApiError } from '@/shared/api/api-error';
import type { QuranPlan } from '@/features/quran/types';
import { useCreateReadingLog } from '@/features/quran/hooks/useCreateReadingLog';
import { ReadingHistory } from '@/features/quran/components/ReadingHistory';
import { useUpdateQuranPlan } from '@/features/quran/hooks/useUpdateQuranPlan';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[#21463c] bg-[#0a1c17]/60 p-4 text-center">
      <span className="text-xl font-bold text-[#e2be69]">{value}</span>
      <span className="text-xs text-[#afc3ba]">{label}</span>
    </div>
  );
}

function PlanOverview({
  plan,
  isArabic,
  quranPagesToday,
  dailyWird,
  daysLeft,
}: {
  plan: QuranPlan;
  isArabic: boolean;
  quranPagesToday: number;
  dailyWird: number;
  daysLeft: number;
}) {
  const createReadingLog = useCreateReadingLog();
  const updatePlan = useUpdateQuranPlan();

  const [isEditPlanOpen, setIsEditPlanOpen] = useState(false);
  const [targetKhatmas, setTargetKhatmas] = useState(plan.targetKhatmas);

  const newTotalPages = targetKhatmas * 604;
  const newRemainingPages = Math.max(newTotalPages - plan.totalPagesRead, 0);

  const newDailyWird = daysLeft > 0 ? Math.round(newRemainingPages / daysLeft) : plan.wirdToday;
  const [isCelebrationOpen, setIsCelebrationOpen] = useState(false);
  const khatmaProgress = Math.min((plan.lastPage / 604) * 100, 100);
  const remainingWird = Math.max(dailyWird - quranPagesToday, 0);
  const completedWird = Math.min(quranPagesToday, dailyWird);

  return (
    <>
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
              ? `هدفك إتمام القرآن ${plan.targetKhatmas} ${plan.targetKhatmas === 1 ? 'مرة' : 'مرات'}`
              : `Your goal is ${plan.targetKhatmas} Quran ${plan.targetKhatmas === 1 ? 'completion' : 'completions'}`}
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setTargetKhatmas(plan.targetKhatmas);
              updatePlan.reset();
              setIsEditPlanOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#d2a747]/40 px-4 py-2 text-sm font-medium text-[#e2be69] transition hover:bg-[#d2a747]/10"
          >
            <Pencil className="size-4" />
            {isArabic ? 'تعديل الخطة' : 'Edit plan'}
          </button>
        </div>

        <div className="space-y-5 rounded-2xl bg-[#0a1c17]/50 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-[#f4efe1]">
              {isArabic ? 'تقدم الختمة الحالية' : 'Current Khatma Progress'}
            </h3>

            <span className="text-sm text-[#e2be69]">
              {isArabic ? `${plan.lastPage} من 604 صفحة` : `${plan.lastPage} of 604 pages`}
            </span>
          </div>

          <div
            className="h-3 overflow-hidden rounded-full bg-[#21463c]"
            role="progressbar"
            aria-valuenow={Math.round(khatmaProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={isArabic ? 'تقدم الختمة الحالية' : 'Current khatma progress'}
          >
            <div
              className="h-full rounded-full bg-[#d2a747] transition-all duration-500"
              style={{ width: `${khatmaProgress}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-[#afc3ba]">
              {isArabic ? 'إجمالي الصفحات المقروءة' : 'Total pages read'}
            </span>

            <span className="font-semibold text-[#f4efe1]">
              {plan.totalPagesRead} / {plan.totalPagesTarget}
            </span>
          </div>

          <div className="rounded-xl border border-[#21463c] bg-[#11302a] p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-sm text-[#afc3ba]">
                {isArabic ? 'ورد اليوم' : "Today's wird"}
              </span>

              <span className="font-semibold text-[#e2be69]">
                {completedWird} / {dailyWird}
              </span>
            </div>

            <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#21463c]">
              <div
                className="h-full rounded-full bg-[#29936f] transition-all duration-500"
                style={{
                  width: `${dailyWird > 0 ? (completedWird / dailyWird) * 100 : 0}%`,
                }}
              />
            </div>

            <p className="text-xs text-[#afc3ba]">
              {remainingWird === 0
                ? isArabic
                  ? '✓ أتممت ورد اليوم'
                  : '✓ Today’s wird completed'
                : isArabic
                  ? `متبقي ${remainingWird} صفحة لإتمام ورد اليوم`
                  : `${remainingWird} pages remaining for today's wird`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Stat
            label={isArabic ? 'وردك اليومي' : "Today's wird"}
            value={`${plan.wirdToday} ${isArabic ? 'صفحة' : 'pages'}`}
          />

          <Stat
            label={isArabic ? 'الصفحات المتبقية' : 'Remaining pages'}
            value={plan.remainingPages}
          />
        </div>

        <div className="flex justify-center">
          <LogReadingDialog
            lastPage={plan.lastPage}
            wirdToday={plan.wirdToday}
            isArabic={isArabic}
            onSubmit={async (values) => {
              const response = await createReadingLog.mutateAsync(values);

              if (response.plan.completedKhatmas > plan.completedKhatmas) {
                setIsCelebrationOpen(true);
              }
            }}
          />
        </div>

        <Dialog open={isCelebrationOpen} onOpenChange={setIsCelebrationOpen}>
          <DialogContent className="overflow-hidden border-[#d2a747]/40 bg-[#11302a] text-center sm:max-w-md">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 16 }, (_, index) => (
                <motion.div
                  key={index}
                  className="absolute top-0 h-3 w-2 rounded-sm"
                  style={{
                    left: `${(index * 37) % 100}%`,
                    backgroundColor: index % 2 === 0 ? '#d2a747' : '#e2be69',
                  }}
                  initial={{ y: -15, opacity: 0, rotate: 0 }}
                  animate={{
                    y: [0, 180],
                    opacity: [1, 1, 0],
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: index * 0.08,
                  }}
                />
              ))}
            </div>

            <DialogHeader className="relative z-10 items-center">
              <div className="mb-2 text-5xl" aria-hidden="true">
                🎉
              </div>

              <DialogTitle className="text-xl font-bold text-[#e2be69]">
                {isArabic ? 'مبارك! أتممت ختمة جديدة' : 'Congratulations! Khatma completed'}
              </DialogTitle>

              <DialogDescription className="text-[#afc3ba]">
                {isArabic
                  ? 'تقبّل الله منك، وجعل القرآن نوراً لقلبك.'
                  : 'May Allah accept your effort and make the Quran a light for your heart.'}
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>

        <p className="text-center text-xs text-[#afc3ba]">
          {isArabic
            ? 'ابدأ بوردك اليومي واجعل القرآن رفيقك في رمضان'
            : 'Start your daily wird and keep the Quran close this Ramadan'}
        </p>
      </section>
      <Dialog
        open={isEditPlanOpen}
        onOpenChange={(open) => {
          setIsEditPlanOpen(open);

          if (open) {
            setTargetKhatmas(plan.targetKhatmas);
            updatePlan.reset();
          }
        }}
      >
        <DialogContent
          dir={isArabic ? 'rtl' : 'ltr'}
          className="max-w-[500px] gap-5 rounded-2xl border border-[#315d50] bg-[#173d34] p-6 text-[#f4efe1] sm:max-w-[500px]"
        >
          <DialogHeader className="gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-[#d2a747]/15 text-[#e2be69]">
                <Pencil className="size-5" />
              </div>

              <DialogTitle className="text-xl font-bold text-[#f4efe1]">
                {isArabic ? 'تعديل خطة الختمة' : 'Edit plan'}
              </DialogTitle>
            </div>

            <DialogDescription className="text-sm leading-6 text-[#afc3ba]">
              {isArabic
                ? 'غيّر عدد الختمات وسنعيد توزيع الصفحات المتبقية على أيام الشهر المتبقية.'
                : 'Change your target khatmas and we will redistribute the remaining pages across the remaining days.'}
            </DialogDescription>
          </DialogHeader>

          {/* Target khatmas */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#315d50] bg-[#0a1c17]/70 p-3">
            <span className="text-sm font-medium text-[#f4efe1]">
              {isArabic ? 'عدد الختمات' : 'Target khatmas'}
            </span>

            <div className="flex items-center gap-4 rounded-xl border border-[#315d50] px-3 py-2">
              <button
                type="button"
                aria-label={isArabic ? 'تقليل عدد الختمات' : 'Decrease khatmas'}
                disabled={targetKhatmas <= 1 || updatePlan.isPending}
                onClick={() => setTargetKhatmas((current) => Math.max(1, current - 1))}
                className="text-[#afc3ba] transition hover:text-[#e2be69] disabled:opacity-30"
              >
                <Minus className="size-4" />
              </button>

              <span className="min-w-5 text-center font-semibold text-[#f4efe1] tabular-nums">
                {targetKhatmas}
              </span>

              <button
                type="button"
                aria-label={isArabic ? 'زيادة عدد الختمات' : 'Increase khatmas'}
                disabled={targetKhatmas >= 10 || updatePlan.isPending}
                onClick={() => setTargetKhatmas((current) => Math.min(10, current + 1))}
                className="text-[#29936f] transition hover:text-[#42b58d] disabled:opacity-30"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          {/* Wird summary */}
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#315d50] bg-[#0a1c17]/70 p-3 text-center">
            <div className="space-y-2">
              <p className="text-xs text-[#afc3ba]">{isArabic ? 'الورد الحالي' : 'Current wird'}</p>
              <p className="font-semibold text-[#afc3ba]">
                {plan.wirdToday}
                <span className="ms-1 text-xs">{isArabic ? 'صفحة' : 'pages'}</span>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#afc3ba]">{isArabic ? 'الورد الجديد' : 'New wird'}</p>
              <p className="font-semibold text-[#e2be69]">
                {newDailyWird}
                <span className="ms-1 text-xs">{isArabic ? 'صفحة' : 'pages'}</span>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#afc3ba]">{isArabic ? 'الأيام المتبقية' : 'Days left'}</p>
              <p className="font-semibold text-[#afc3ba]">
                {daysLeft}
                <span className="ms-1 text-xs">{isArabic ? 'يوماً' : 'days'}</span>
              </p>
            </div>
          </div>

          {/* Preserved reading progress notice */}
          <div className="flex items-start gap-2 rounded-xl bg-[#4b401b] p-3 text-xs leading-6 text-[#e2be69]">
            <span className="shrink-0 text-base" aria-hidden="true">
              ⓘ
            </span>
            <p>
              {isArabic
                ? `قراءاتك السابقة محفوظة، وسيُحتسب الورد من آخر صفحة وصلت إليها (${plan.totalPagesRead}).`
                : `Your previous reading is preserved. The new wird starts from your last read page (${plan.totalPagesRead}).`}
            </p>
          </div>

          {updatePlan.isError && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {isArabic
                ? 'تعذر تحديث الخطة. حاول مرة أخرى.'
                : 'Could not update the plan. Please try again.'}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={updatePlan.isPending}
              onClick={() => setIsEditPlanOpen(false)}
              className="rounded-xl border border-[#315d50] px-5 py-3 text-sm font-semibold text-[#f4efe1] transition hover:bg-[#315d50]/40 disabled:opacity-50"
            >
              {isArabic ? 'إلغاء' : 'Cancel'}
            </button>

            <button
              type="button"
              disabled={updatePlan.isPending || targetKhatmas === plan.targetKhatmas}
              onClick={async () => {
                try {
                  await updatePlan.mutateAsync({ targetKhatmas });
                  setIsEditPlanOpen(false);
                } catch {
                  // The mutation error is displayed inside the dialog.
                }
              }}
              className="rounded-xl bg-[#29936f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#237e60] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {updatePlan.isPending
                ? isArabic
                  ? 'جارٍ حفظ التعديل...'
                  : 'Saving...'
                : isArabic
                  ? 'حفظ التعديل'
                  : 'Save changes'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="mx-auto w-full max-w-2xl">
        <ReadingHistory />
      </div>
    </>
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

        <PlanOverview
          plan={plan}
          isArabic={isArabic}
          quranPagesToday={today.summary.quranPagesToday}
          dailyWird={plan.wirdToday}
          daysLeft={
            today.season ? Math.max(0, today.season.daysCount - (today.ramadanDay ?? 0) + 1) : 0
          }
        />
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
          onClick={() => createPlan.mutate({ targetKhatmas: khatmas })}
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
