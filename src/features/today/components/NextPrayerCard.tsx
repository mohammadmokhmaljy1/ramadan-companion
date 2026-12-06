import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { Today, PrayerName } from '@/features/today/types';
import { useCountdown } from '@/shared/hooks/useCountdown';

interface NextPrayerCardProps {
  nextPrayer: Today['nextPrayer'];
  onCountdownComplete: () => void;
}

const prayerLabels: Record<PrayerName, { ar: string; en: string }> = {
  fajr: { ar: 'الفجر', en: 'Fajr' },
  sunrise: { ar: 'الشروق', en: 'Sunrise' },
  dhuhr: { ar: 'الظهر', en: 'Dhuhr' },
  asr: { ar: 'العصر', en: 'Asr' },
  maghrib: { ar: 'المغرب', en: 'Maghrib' },
  isha: { ar: 'العشاء', en: 'Isha' },
};

export default function NextPrayerCard({ nextPrayer, onCountdownComplete }: NextPrayerCardProps) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const targetIso = nextPrayer?.at ?? '';
  const { hours, minutes, seconds, isDone } = useCountdown(targetIso);

  const completedTarget = useRef<string | null>(null);
  const onCompleteRef = useRef(onCountdownComplete);

  useEffect(() => {
    onCompleteRef.current = onCountdownComplete;
  }, [onCountdownComplete]);

  useEffect(() => {
    if (
      !nextPrayer ||
      !isDone ||
      Date.parse(nextPrayer.at) > Date.now() ||
      completedTarget.current === nextPrayer.at
    ) {
      return;
    }

    completedTarget.current = nextPrayer.at;
    onCompleteRef.current();
  }, [isDone, nextPrayer]);

  if (!nextPrayer) return null;

  const countdown = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');

  const prayerName = prayerLabels[nextPrayer.name][isArabic ? 'ar' : 'en'];

  return (
    <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-start">
      <span className="inline-flex w-fit items-center rounded-full border border-[#d2a747]/40 bg-[#163f33]/85 px-3 py-1 text-xs font-medium text-[#e2be69]">
        {isArabic ? 'الصلاة القادمة' : 'Next Prayer'}
      </span>

      <h2 className="text-xl font-bold text-[#f4efe1] sm:text-2xl">{prayerName}</h2>

      <p className="text-sm text-[#afc3ba]">
        {isArabic ? 'وقت الصلاة' : 'Prayer time'}: {nextPrayer.time}
      </p>

      <p
        dir="ltr"
        className="text-3xl font-bold tracking-wider text-[#e2be69] tabular-nums sm:text-4xl"
        aria-label={`${hours} hours, ${minutes} minutes, ${seconds} seconds`}
      >
        {countdown}
      </p>
    </div>
  );
}
