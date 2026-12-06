import { useAuth } from '@/features/auth/context/useAuth';
import type { Today } from '@/features/today/types';
import { useTranslation } from 'react-i18next';

interface TodayHeaderProps {
  today: Today;
}

export default function TodayHeader({ today }: TodayHeaderProps) {
  const { user } = useAuth();
  const { i18n } = useTranslation();

  const isArabic = i18n.language.startsWith('ar');
  const firstName = user?.fullName?.trim().split(/\s+/)[0] ?? '';

  const gregorianDate = new Intl.DateTimeFormat(isArabic ? 'ar' : 'en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${today.gregorianDate}T00:00:00`));

  const progress = today.isRamadan && today.ramadanDay ? (today.ramadanDay / 30) * 100 : 0;

  return (
    <div className="flex flex-col items-center gap-3 sm:items-center">
      <div
        className="flex size-32 items-center justify-center rounded-full p-[6px]"
        style={{
          background: `conic-gradient(#d2a747 ${progress}%, #1f7055 ${progress}% 100%)`,
        }}
      >
        <div className="flex size-full flex-col items-center justify-center rounded-full bg-[#11302a]">
          <span className="text-4xl leading-none font-bold text-[#f4efe1] tabular-nums">
            {today.isRamadan ? today.ramadanDay : 0}
          </span>
          <span className="mt-1.5 text-xs text-[#6cc4a1]">
            {isArabic ? 'من 30 يوماً' : 'of 30 days'}
          </span>
        </div>
      </div>

      <p className="text-sm font-medium text-[#e2be69] tabular-nums">
        {today.isRamadan
          ? isArabic
            ? `بقي ${30 - (today.ramadanDay ?? 0)} يوماً`
            : `${30 - (today.ramadanDay ?? 0)} days left`
          : today.daysUntilRamadan !== null
            ? isArabic
              ? `متبقي ${today.daysUntilRamadan} يوماً على رمضان`
              : `${today.daysUntilRamadan} days until Ramadan`
            : isArabic
              ? 'لم يبدأ الشهر بعد'
              : 'Ramadan has not started'}
      </p>

      <div className="sr-only">
        <span>
          {today.isRamadan
            ? isArabic
              ? `اليوم ${today.ramadanDay} من رمضان`
              : `Day ${today.ramadanDay} of Ramadan`
            : isArabic
              ? 'رمضان لم يبدأ بعد'
              : 'Ramadan has not started yet'}
        </span>
        {firstName && (
          <span>{isArabic ? `السلام عليكم ${firstName}` : `Assalamu Alaikum ${firstName}`}</span>
        )}
        <span>
          {today.hijriDate.day} {today.hijriDate.monthName} {today.hijriDate.year} هـ —{' '}
          {gregorianDate}
        </span>
      </div>
    </div>
  );
}
