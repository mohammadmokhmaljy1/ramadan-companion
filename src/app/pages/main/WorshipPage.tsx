import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays } from 'lucide-react';
import { useSearchParams } from 'react-router';

import { useToday } from '@/features/today/hooks/useToday';
import { ErrorState } from '@/shared/components/ErrorState';
import { EmptyState } from '@/shared/components/EmptyState';
import { LoadingSkeleton } from '@/shared/components/LoadingSkeleton';

import { WorshipLogForm } from '@/features/worship/components/WorshipLogForm';
import { useFastMissReasons } from '@/features/worship/hooks/useFastMissReasons';
import { useSaveWorshipDay } from '@/features/worship/hooks/useSaveWorshipDay';
import { useWorshipDay } from '@/features/worship/hooks/useWorshipDay';

import type { SaveWorshipDayPayload } from '@/features/worship/types';
import { useWorshipDays } from '@/features/worship/hooks/useWorshipDays';

export default function WorshipPage() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const todayQuery = useToday();
  const ramadanDay = todayQuery.data?.ramadanDay ?? 0;

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedDay = Number(searchParams.get('day'));

  const selectedDay =
    Number.isInteger(requestedDay) && requestedDay >= 1 && requestedDay <= ramadanDay
      ? requestedDay
      : ramadanDay;

  useEffect(() => {
    if (ramadanDay < 1) return;

    const currentDay = searchParams.get('day');

    if (currentDay !== String(selectedDay)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('day', String(selectedDay));
      setSearchParams(nextParams, { replace: true });
    }
  }, [ramadanDay, selectedDay, searchParams, setSearchParams]);

  const worshipQuery = useWorshipDay(selectedDay);
  const daysQuery = useWorshipDays();
  const reasonsQuery = useFastMissReasons();
  const saveMutation = useSaveWorshipDay();

  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSave = async (payload: SaveWorshipDayPayload): Promise<boolean> => {
    setSaveError(null);

    try {
      await saveMutation.mutateAsync(payload);
      return true;
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : isArabic
            ? 'تعذر حفظ سجل العبادات.'
            : 'Unable to save worship log.',
      );

      return false;
    }
  };

  if (todayQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 p-5 sm:p-8">
        <LoadingSkeleton count={3} />
      </main>
    );
  }

  if (todayQuery.isError || !todayQuery.data) {
    return (
      <main className="mx-auto w-full max-w-5xl p-5 sm:p-8">
        <ErrorState
          title={isArabic ? 'تعذر تحميل بيانات اليوم' : 'Unable to load today data'}
          description={todayQuery.error?.message}
          onRetry={() => {
            void todayQuery.refetch();
          }}
        />
      </main>
    );
  }

  if (!todayQuery.data.isRamadan || ramadanDay === 0) {
    return (
      <main className="mx-auto w-full max-w-5xl p-5 sm:p-8" dir={isArabic ? 'rtl' : 'ltr'}>
        <EmptyState
          icon={CalendarDays}
          title={
            isArabic ? 'سجل العبادات متاح في رمضان' : 'Worship log is available during Ramadan'
          }
          description={
            isArabic
              ? 'سيظهر هنا سجل العبادات اليومي عند حلول شهر رمضان.'
              : 'Your daily worship log will be available here during Ramadan.'
          }
        />
      </main>
    );
  }

  if (worshipQuery.isPending || reasonsQuery.isPending || daysQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 p-5 sm:p-8">
        <LoadingSkeleton count={3} />
      </main>
    );
  }

  if (worshipQuery.isError || reasonsQuery.isError || daysQuery.isError) {
    const error = worshipQuery.error ?? reasonsQuery.error ?? daysQuery.error;

    return (
      <main className="mx-auto w-full max-w-5xl p-5 sm:p-8">
        <ErrorState
          title={isArabic ? 'تعذر تحميل سجل العبادات' : 'Unable to load worship log'}
          description={
            error?.message ??
            (isArabic ? 'حدث خطأ أثناء تحميل البيانات.' : 'An error occurred while loading data.')
          }
          onRetry={() => {
            void worshipQuery.refetch();
            void reasonsQuery.refetch();
            void daysQuery.refetch();
          }}
        />
      </main>
    );
  }

  if (!worshipQuery.data || !reasonsQuery.data) {
    return null;
  }

  return (
    <main
      className="mx-auto w-full max-w-5xl space-y-6 p-5 pb-28 sm:p-8"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {saveError && (
        <p role="alert" className="text-destructive text-sm">
          {saveError}
        </p>
      )}

      <WorshipLogForm
        worshipLog={worshipQuery.data}
        fastMissReasons={reasonsQuery.data}
        isArabic={isArabic}
        isSaving={saveMutation.isPending}
        onSubmit={handleSave}
        ramadanDay={ramadanDay}
        selectedDay={selectedDay}
        days={daysQuery.data ?? []}
        onSelectDay={(day) => {
          const nextParams = new URLSearchParams(searchParams);
          nextParams.set('day', String(day));
          setSearchParams(nextParams);
        }}
      />
    </main>
  );
}
