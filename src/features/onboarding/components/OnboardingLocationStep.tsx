import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CountrySelect from '@/features/onboarding/components/CountrySelect';
import type { OnboardingFormValues } from '@/features/onboarding/components/OnboardingStepper';

export default function OnboardingLocationStep() {
  const { i18n } = useTranslation();

  const {
    register,
    formState: { errors },
  } = useFormContext<OnboardingFormValues>();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  return (
    <section dir={isArabic ? 'rtl' : 'ltr'} className="flex flex-col gap-5">
      <div className="space-y-1 text-start">
        <h1 className="text-[23px] leading-[1.5] font-bold text-[#f4efe1]">
          {isArabic ? 'أين تصوم هذا العام؟' : 'Where are you fasting this year?'}
        </h1>

        <p className="text-[12px] leading-5 text-[#afc3ba]">
          {isArabic
            ? 'حدد بلدك ومدينتك لضبط إعدادات رمضان ومواقيت الصلاة.'
            : 'Select your country and city to configure your Ramadan and prayer time settings.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <CountrySelect />

        <div className="space-y-1.5">
          <label htmlFor="city" className="block text-[12px] text-[#afc3ba]">
            {isArabic ? 'المدينة' : 'City'}
          </label>

          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            placeholder={isArabic ? 'أدخل اسم المدينة' : 'Enter your city'}
            aria-invalid={Boolean(errors.city)}
            className="h-[48px] w-full rounded-xl border border-[#21463c] bg-[#0c2520] px-4 text-[13px] text-[#f4efe1] placeholder:text-[#6f8c81] focus:border-[#367b65] focus:ring-1 focus:ring-[#367b65] focus:outline-none"
            {...register('city', {
              required: isArabic ? 'المدينة مطلوبة' : 'City is required',
            })}
          />

          {errors.city?.message && (
            <p role="alert" className="text-[11px] text-red-400">
              {String(errors.city.message)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
