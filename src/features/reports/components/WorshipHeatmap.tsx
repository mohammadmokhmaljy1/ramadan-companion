import type { WorshipLog } from '@/features/worship/types';

interface WorshipHeatmapProps {
  logs: (WorshipLog | undefined)[];
  days: number[];
  isArabic: boolean;
}

const worshipRows = [
  {
    key: 'fasted',
    label: { ar: 'الصيام', en: 'Fasting' },
    completed: (log: WorshipLog) => log.fasted,
  },
  {
    key: 'congregation',
    label: { ar: 'الصلاة جماعة', en: 'Congregation' },
    completed: (log: WorshipLog) => log.congregationCount >= 5,
    partial: (log: WorshipLog) => log.congregationCount > 0 && log.congregationCount < 5,
  },
  {
    key: 'tarawih',
    label: { ar: 'التراويح', en: 'Tarawih' },
    completed: (log: WorshipLog) => log.tarawihRakats > 0,
  },
  {
    key: 'qiyam',
    label: { ar: 'قيام الليل', en: 'Qiyam' },
    completed: (log: WorshipLog) => log.qiyamRakats > 0,
  },
  {
    key: 'nawafil',
    label: { ar: 'النوافل', en: 'Nawafil' },
    completed: (log: WorshipLog) => log.nawafilRakats > 0,
  },
  {
    key: 'adhkar',
    label: { ar: 'الأذكار', en: 'Adhkar' },
    completed: (log: WorshipLog) => log.morningAdhkar && log.eveningAdhkar,
    partial: (log: WorshipLog) => log.morningAdhkar !== log.eveningAdhkar,
  },
  {
    key: 'sadaqah',
    label: { ar: 'الصدقة', en: 'Sadaqah' },
    completed: (log: WorshipLog) => log.sadaqah,
  },
];

export function WorshipHeatmap({ logs, days, isArabic }: WorshipHeatmapProps) {
  return (
    <section className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[var(--card-shadow)] sm:p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
          {isArabic ? 'خريطة الالتزام' : 'Daily Worship Tracking'}
        </h2>
      </div>

      <div className="overflow-x-auto pb-1">
        <table className="w-full border-collapse text-center text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]/70 text-[var(--text-muted)]">
              <th className="sticky start-0 z-10 bg-[var(--surface-card)] px-2.5 py-2 text-start font-medium whitespace-nowrap">
                {isArabic ? 'العبادة' : 'Worship'}
              </th>

              {days.map((day) => (
                <th
                  key={day}
                  className="min-w-7 px-1 py-2 text-xs font-medium tabular-nums sm:min-w-8"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {worshipRows.map((row) => (
              <tr key={row.key} className="border-b border-[var(--border-subtle)]/40 last:border-0">
                <th className="sticky start-0 z-10 bg-[var(--surface-card)] px-2.5 py-2 text-start text-xs font-medium whitespace-nowrap text-[var(--text-secondary)] sm:text-sm">
                  {isArabic ? row.label.ar : row.label.en}
                </th>

                {logs.map((log, index) => {
                  const completed = log ? row.completed(log) : false;
                  const partial = log && !completed ? (row.partial?.(log) ?? false) : false;

                  return (
                    <td key={days[index]} className="px-1 py-2">
                      <span
                        aria-label={
                          !log
                            ? isArabic
                              ? 'لم يُسجّل'
                              : 'Not recorded'
                            : completed
                              ? isArabic
                                ? 'مكتمل'
                                : 'Completed'
                              : partial
                                ? isArabic
                                  ? 'جزئي'
                                  : 'Partial'
                                : isArabic
                                  ? 'غير مكتمل'
                                  : 'Not completed'
                        }
                        className={`mx-auto block size-4 rounded-[4px] transition-colors sm:size-[18px] ${
                          !log
                            ? 'border border-[var(--border-subtle)]/50 bg-[var(--primary-950)]/75'
                            : completed
                              ? 'bg-[var(--primary-600)]'
                              : partial
                                ? 'bg-[var(--gold-500)]'
                                : 'bg-[var(--primary-950)]'
                        }`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-start gap-4 pt-1 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-[var(--primary-600)]" />
          {isArabic ? 'مكتمل' : 'Completed'}
        </span>

        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-[var(--gold-500)]" />
          {isArabic ? 'جزئي' : 'Partial'}
        </span>

        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] border border-[var(--border-subtle)]/60 bg-[var(--primary-950)]" />
          {isArabic ? 'لم يُسجّل' : 'Not recorded'}
        </span>
      </div>
    </section>
  );
}
