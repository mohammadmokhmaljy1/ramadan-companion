import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { WorshipDaySummary } from '../types';

interface RamadanDayPickerProps {
  ramadanDay: number;
  selectedDay: number;
  days: WorshipDaySummary[];
  onSelectDay: (day: number) => void;
  isArabic: boolean;
}

export function RamadanDayPicker({
  ramadanDay,
  selectedDay,
  days,
  onSelectDay,
  isArabic,
}: RamadanDayPickerProps) {
  const getCompletionColor = (completion: number) => {
    if (completion >= 100) return 'bg-[#43c58f]';
    if (completion > 0) return 'bg-[#e2bd62]';
    return 'bg-[#78988b]';
  };

  const startDay = Math.floor((selectedDay - 1) / 6) * 6 + 1;

  const visibleDays = Array.from(
    { length: Math.min(6, ramadanDay - startDay + 1) },
    (_, index) => startDay + index,
  );

  return (
    <div className="flex min-w-0 items-center gap-1.5" dir="rtl">
      <button
        type="button"
        disabled={startDay <= 1}
        onClick={() => onSelectDay(Math.max(1, startDay - 6))}
        aria-label={isArabic ? 'الأيام السابقة' : 'Previous days'}
        className="shrink-0 text-[#78988b] transition-colors hover:text-[#55c49a] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ChevronRight size={20} />
      </button>

      <div className="grid min-w-0 flex-1 grid-cols-6 gap-1.5">
        {visibleDays.map((day) => {
          const completion = days.find((item) => item.ramadanDay === day)?.completion ?? 0;
          const isSelected = day === selectedDay;

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDay(day)}
              aria-pressed={isSelected}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-lg border px-1 py-2 transition-colors ${
                isSelected
                  ? 'border-[#d2a747] bg-[#153b31] text-[#e2bd62]'
                  : 'border-[#21463c] bg-[#11302a] text-[#f3efdf] hover:bg-[#19483b]'
              }`}
            >
              <span className="text-sm font-semibold" dir="ltr">
                {day}
              </span>

              <span className="text-[9px] text-[#78988b]">{isArabic ? 'رمضان' : 'Ramadan'}</span>

              <span className={`size-1.5 rounded-full ${getCompletionColor(completion)}`} />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={startDay + 6 > ramadanDay}
        onClick={() => onSelectDay(Math.min(startDay + 6, ramadanDay))}
        aria-label={isArabic ? 'الأيام التالية' : 'Next days'}
        className="shrink-0 text-[#78988b] transition-colors hover:text-[#55c49a] disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ChevronLeft size={20} />
      </button>
    </div>
  );
}
