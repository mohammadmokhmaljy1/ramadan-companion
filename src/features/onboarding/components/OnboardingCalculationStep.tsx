import { useTranslation } from 'react-i18next';

import PrayerCalculationFields from '@/shared/components/PrayerCalculationFields';

export default function OnboardingCalculationStep() {
  const { i18n } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  return (
    <section dir={isArabic ? 'rtl' : 'ltr'} className="flex flex-col gap-5">
      <div className="space-y-1 text-start">
        <h1 className="text-[23px] leading-[1.5] font-bold text-[#f4efe1]">
          {isArabic ? 'كيف نحسب مواقيت الصلاة؟' : 'How should we calculate prayer times?'}
        </h1>

        <p className="text-[12px] leading-5 text-[#afc3ba]">
          {isArabic
            ? 'اختر طريقة الحساب المناسبة لبلدك، واضبط التاريخ الهجري عند الحاجة.'
            : 'Choose the calculation method for your country and adjust the Hijri date if needed.'}
        </p>
      </div>

      <PrayerCalculationFields />
    </section>
  );
}
