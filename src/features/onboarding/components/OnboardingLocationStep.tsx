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
    <section className="space-y-7" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="space-y-2 text-start">
        <h1 className="text-2xl font-bold text-[#f4efe1] sm:text-3xl">
          {isArabic ? 'أين تصوم هذا العام؟' : 'Where are you fasting this year?'}
        </h1>

        <p className="text-sm leading-6 text-[#afc3ba] sm:text-base">
          {isArabic
            ? 'اختر الدولة والمدينة لتخصيص تجربتك في رفيق رمضان.'
            : 'Choose your country and city to personalize your Ramadan Companion experience.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CountrySelect />

        <div className="space-y-2">
          <label htmlFor="city" className="block text-sm text-[#afc3ba]">
            {isArabic ? 'المدينة' : 'City'}
          </label>

          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            placeholder={isArabic ? 'أدخل اسم المدينة' : 'Enter your city'}
            aria-invalid={Boolean(errors.city)}
            className="h-12 w-full rounded-xl border border-[#21463c] bg-[#0c2520] px-4 text-[#f4efe1] placeholder:text-[#6f8c81] focus:ring-2 focus:ring-[#6CC4A1] focus:outline-none"
            {...register('city', {
              required: isArabic ? 'المدينة مطلوبة' : 'City is required',
            })}
          />

          {errors.city?.message && (
            <p role="alert" className="text-sm text-red-400">
              {String(errors.city.message)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
