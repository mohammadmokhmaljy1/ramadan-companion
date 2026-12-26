import { useState } from 'react';
import { BookOpen, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

import { useDeleteQuranReadingLog } from '../hooks/useDeleteQuranReadingLog';
import { useQuranReadingLogs } from '../hooks/useQuranReadingLogs';
import type { QuranReadingLog } from '../types';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { EmptyState } from '@/shared/components/EmptyState';
import { ErrorState } from '@/shared/components/ErrorState';
import { Button } from '@/shared/ui/button';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

function groupLogsByRamadanDay(logs: QuranReadingLog[]) {
  const groups = new Map<number, QuranReadingLog[]>();

  for (const log of logs) {
    const dayLogs = groups.get(log.ramadanDay) ?? [];
    dayLogs.push(log);
    groups.set(log.ramadanDay, dayLogs);
  }

  return Array.from(groups.entries()).sort(([dayA], [dayB]) => dayB - dayA);
}

export function ReadingHistory() {
  const { t } = useTranslation();

  const [selectedLog, setSelectedLog] = useState<QuranReadingLog | null>(null);

  const { data: logs, isPending, isError, refetch } = useQuranReadingLogs();

  const deleteMutation = useDeleteQuranReadingLog();
  const isOnline = useOnlineStatus();

  function handleDelete() {
    if (!selectedLog || !isOnline) {
      return;
    }

    deleteMutation.mutate(selectedLog.id, {
      onError: () => {
        toast.error(t('quran.deleteError'));
      },
    });

    setSelectedLog(null);
  }

  if (isPending) {
    return (
      <div className="flex justify-center py-8" role="status">
        <Loader2 className="text-primary size-6 animate-spin" />
      </div>
    );
  }

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }

  if (!logs || logs.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title={t('quran.noHistory')}
        description={t('quran.noHistoryDescription')}
      />
    );
  }

  const groupedLogs = groupLogsByRamadanDay(logs);

  return (
    <section className="space-y-4">
      <h2 className="text-foreground text-lg font-semibold">{t('quran.readingHistory')}</h2>

      <div className="space-y-4">
        {groupedLogs.map(([day, dayLogs]) => (
          <div key={day} className="space-y-2">
            <h3 className="text-muted-foreground text-sm font-semibold">
              {t('quran.day', { day })}
            </h3>

            <div className="space-y-2">
              {dayLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-card border-border flex items-center justify-between gap-3 rounded-xl border p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
                      <BookOpen className="size-4" />
                    </div>

                    <span className="text-foreground text-sm">
                      {t('quran.pages', {
                        from: log.fromPage,
                        to: log.toPage,
                      })}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-muted-foreground text-xs">
                      {t('quran.pagesCount', { count: log.pagesCount })}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive size-9"
                      aria-label={t('quran.deleteLog')}
                      disabled={deleteMutation.isPending || !isOnline}
                      onClick={() => setSelectedLog(log)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={selectedLog !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) {
            setSelectedLog(null);
          }
        }}
        title={t('quran.confirmDeleteTitle')}
        description={t('quran.confirmDeleteDescription')}
        confirmLabel={t('quran.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
        isConfirmDisabled={!isOnline}
      />
    </section>
  );
}
