import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Goal } from '../types';
import { useGoalDetails } from '../hooks/useGoalDetails';

import { ErrorState } from '@/shared/components/ErrorState';
import { LoadingSkeleton } from '@/shared/components/LoadingSkeleton';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/shared/ui/drawer';

interface GoalDetailsDialogProps {
  goal: Goal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GoalDetailsDialog({ goal, open, onOpenChange }: GoalDetailsDialogProps) {
  const { t, i18n } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);

  const goalId = goal?.id ?? 0;
  const detailsQuery = useGoalDetails(goalId);

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? i18n.language.startsWith('ar');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)');

    const updateScreenSize = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateScreenSize();
    mediaQuery.addEventListener('change', updateScreenSize);

    return () => {
      mediaQuery.removeEventListener('change', updateScreenSize);
    };
  }, []);

  const details = detailsQuery.data;
  const progressEntries = details?.progress ?? [];

  const maxValue = Math.max(
    details?.goal.targetValue ?? 0,
    ...progressEntries.map((entry) => entry.value),
    1,
  );

  const content = (
    <div dir={isArabic ? 'rtl' : 'ltr'} className="space-y-6">
      {detailsQuery.isPending ? (
        <LoadingSkeleton count={3} />
      ) : detailsQuery.isError ? (
        <ErrorState
          title={t('goals.unableToLoadDetails')}
          description={detailsQuery.error.message}
          onRetry={() => {
            void detailsQuery.refetch();
          }}
        />
      ) : details ? (
        <>
          <div className="rounded-xl border border-[#21463c] bg-[#0a1c17] p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#a6b8ae]">{t('goals.targetValue')}</span>

              <span className="font-semibold text-[#e2be69]">
                {details.goal.targetValue} {details.goal.unit}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-[#a6b8ae]">{t('goals.totalProgress')}</span>

              <span className="font-semibold text-[#f4f0df]">
                {details.goal.totalValue} {details.goal.unit}
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#21463c]">
              <div
                className="h-full rounded-full bg-[#d2a747] transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, details.goal.progressPercent))}%`,
                }}
              />
            </div>

            <p className="mt-2 text-end text-xs text-[#d2a747]">
              {Math.round(details.goal.progressPercent)}%
            </p>
          </div>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-[#f4f0df]">{t('goals.progressHistory')}</h3>

            {progressEntries.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#21463c] p-6 text-center text-sm text-[#8da99f]">
                {t('goals.noProgressHistory')}
              </p>
            ) : (
              <>
                <div className="flex h-40 items-end gap-2 overflow-x-auto rounded-xl border border-[#21463c] bg-[#0a1c17] p-3">
                  {progressEntries.map((entry) => {
                    const barHeight = Math.max(4, (entry.value / maxValue) * 100);

                    return (
                      <div
                        key={entry.ramadanDay}
                        className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
                        title={`${t('goals.ramadanDay')} ${entry.ramadanDay}: ${entry.value}`}
                      >
                        <span className="text-[10px] text-[#a6b8ae]">{entry.value}</span>

                        <div
                          className="w-full max-w-8 rounded-t-md bg-[#d2a747]"
                          style={{ height: `${barHeight}%` }}
                        />

                        <span className="text-[10px] text-[#8da99f]">{entry.ramadanDay}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  {progressEntries
                    .slice()
                    .sort((a, b) => b.ramadanDay - a.ramadanDay)
                    .map((entry) => (
                      <div
                        key={entry.ramadanDay}
                        className="flex items-center justify-between rounded-lg border border-[#21463c] bg-[#0a1c17] px-4 py-3"
                      >
                        <span className="text-sm text-[#a6b8ae]">
                          {t('goals.ramadanDay')} {entry.ramadanDay}
                        </span>

                        <span className="text-sm font-semibold text-[#e2be69]">
                          {entry.value} {details.goal.unit}
                        </span>
                      </div>
                    ))}
                </div>
              </>
            )}
          </section>
        </>
      ) : null}
    </div>
  );

  const title = goal?.title ?? t('goals.details');
  const description = t('goals.detailsDescription');

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="h-dvh overflow-y-auto border-[#21463c] bg-[#11302a] text-[#f4efe1]">
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription className="text-[#afc3ba]">{description}</DrawerDescription>
          </DrawerHeader>

          <div className="overflow-y-auto px-4 pb-8">{content}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-[#21463c] bg-[#11302a] text-[#f4efe1] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-[#afc3ba]">{description}</DialogDescription>
        </DialogHeader>

        {content}
      </DialogContent>
    </Dialog>
  );
}
