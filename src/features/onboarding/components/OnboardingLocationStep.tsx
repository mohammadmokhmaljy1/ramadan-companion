import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Clock3 } from 'lucide-react';

import { getCalculationMethods, getPrayerTimes } from '@/features/onboarding/api';
import CountrySelect from '@/features/onboarding/components/CountrySelect';
import type { OnboardingFormValues } from '@/features/onboarding/components/OnboardingStepper';

const prayerLabels = {
  Fajr: { ar: 'الفجر', en: 'Fajr' },
  Sunrise: { ar: 'الشروق', en: 'Sunrise' },
  Dhuhr: { ar: 'الظهر', en: 'Dhuhr' },
  Asr: { ar: 'العصر', en: 'Asr' },
  Maghrib: { ar: 'المغرب', en: 'Maghrib' },
  Isha: { ar: 'العشاء', en: 'Isha' },
} as const;

export default function OnboardingLocationStep() {
  const { i18n } = useTranslation();

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<OnboardingFormValues>();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const country = watch('country');
  const city = watch('city')?.trim() ?? '';
  const calculationMethod = watch('calculationMethod');
  const hijriAdjustment = watch('hijriAdjustment');

  const {
    data: calculationMethods = [],
    isLoading: isLoadingMethods,
    isError: isMethodsError,
    refetch: refetchMethods,
  } = useQuery({
    queryKey: ['calculation-methods'],
    queryFn: getCalculationMethods,
  });

  const canLoadPrayerTimes = Boolean(country && city.length >= 2 && calculationMethod > 0);

  const {
    data: prayerTimes,
    isLoading: isLoadingPrayerTimes,
    isError: isPrayerTimesError,
    refetch: refetchPrayerTimes,
  } = useQuery({
    queryKey: ['onboarding-prayer-times', city, country, calculationMethod, hijriAdjustment],
    queryFn: () =>
      getPrayerTimes({
        city,
        country,
        calculationMethod,
        hijriAdjustment,
      }),
    enabled: canLoadPrayerTimes,
    staleTime: 1000 * 60 * 30,
    retry: 1,
  });

  const hijriOptions: {
    value: -1 | 0 | 1;
    label: string;
  }[] = [
    { value: -1, label: isArabic ? '-1 يوم' : '-1 day' },
    { value: 0, label: '0' },
    { value: 1, label: isArabic ? '+1 يوم' : '+1 day' },
  ];

  return (
    <section dir={isArabic ? 'rtl' : 'ltr'} className="flex flex-col gap-5">
      {/* Heading */}
      <div className="space-y-1 text-start">
        <h1 className="text-[23px] leading-[1.5] font-bold text-[#f4efe1]">
          {isArabic ? 'أين تصوم هذا العام؟' : 'Where are you fasting this year?'}
        </h1>

        <p className="text-[12px] leading-5 text-[#afc3ba]">
          {isArabic
            ? 'نستخدم مدينتك وطريقة الحساب لجلب مواقيت الشهر كاملة وحفظها على جهازك.'
            : 'We use your city and calculation method to get accurate prayer times and save them on your device.'}
        </p>
      </div>

      {/* Country and city */}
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

      {/* Calculation method and Hijri adjustment */}
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_126px] sm:gap-4">
        {/* Calculation method - appears on the right in RTL */}
        <div className="space-y-1.5">
          <label htmlFor="calculationMethod" className="block text-[12px] text-[#afc3ba]">
            {isArabic ? 'طريقة حساب المواقيت' : 'Prayer calculation method'}
          </label>

          <select
            id="calculationMethod"
            aria-invalid={Boolean(errors.calculationMethod)}
            disabled={isLoadingMethods || isMethodsError}
            className="h-[48px] w-full rounded-xl border border-[#21463c] bg-[#0c2520] px-4 text-[13px] text-[#f4efe1] focus:border-[#367b65] focus:ring-1 focus:ring-[#367b65] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            {...register('calculationMethod', {
              valueAsNumber: true,
              required: isArabic
                ? 'يرجى اختيار طريقة الحساب'
                : 'Please select a calculation method',
            })}
          >
            {isLoadingMethods ? (
              <option value="">{isArabic ? 'جارٍ التحميل...' : 'Loading...'}</option>
            ) : (
              <>
                <option value="">
                  {isArabic ? 'اختر طريقة الحساب' : 'Select calculation method'}
                </option>

                {calculationMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.name}
                  </option>
                ))}
              </>
            )}
          </select>

          {isMethodsError && (
            <div className="flex items-center justify-between gap-2">
              <p role="alert" className="text-[11px] text-red-400">
                {isArabic ? 'تعذر تحميل طرق الحساب' : 'Failed to load methods'}
              </p>

              <button
                type="button"
                onClick={() => void refetchMethods()}
                className="text-[11px] text-[#6CC4A1] underline"
              >
                {isArabic ? 'إعادة المحاولة' : 'Retry'}
              </button>
            </div>
          )}

          {errors.calculationMethod?.message && (
            <p role="alert" className="text-[11px] text-red-400">
              {String(errors.calculationMethod.message)}
            </p>
          )}
        </div>

        {/* Hijri adjustment - appears on the left in RTL */}
        <div className="space-y-1.5">
          <label className="block text-[12px] text-[#afc3ba]">
            {isArabic ? 'تعديل التاريخ الهجري' : 'Hijri adjustment'}
          </label>

          <div
            role="group"
            aria-label={isArabic ? 'تعديل التاريخ الهجري' : 'Hijri adjustment'}
            className="grid h-[40px] grid-cols-3 items-center rounded-xl border border-[#21463c] bg-[#0c2520] p-1"
          >
            {hijriOptions.map((option) => {
              const isSelected = hijriAdjustment === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setValue('hijriAdjustment', option.value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  className={`flex h-full items-center justify-center rounded-lg px-1 text-[12px] font-medium transition-colors ${
                    isSelected ? 'bg-[#d6aa42] text-[#18271e]' : 'text-[#afc3ba] hover:bg-[#174237]'
                  }`}
                >
                  {option.value === -1 ? (
                    <span className="text-[13px]">−</span>
                  ) : option.value === 1 ? (
                    <span className="text-[13px]">+</span>
                  ) : (
                    '0'
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hijri adjustment hint */}
      <p className="flex items-center gap-1.5 text-[10px] leading-4 text-[#718f82]">
        <span className="text-[13px]">ⓘ</span>
        {isArabic
          ? 'غيّر التاريخ الهجري يومًا إذا اختلفت بداية رمضان في بلدك عن التقويم.'
          : 'Adjust the Hijri date by one day if Ramadan starts differently in your country.'}
      </p>

      {/* Prayer times: hidden until location is entered */}
      {canLoadPrayerTimes && (
        <div className="space-y-3 rounded-2xl border border-[#21483c] bg-[#0b2922] p-4">
          {/* Prayer times header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Clock3 className="size-[17px] shrink-0 text-[#e2b94f]" />

              <h2 className="truncate text-[12px] font-medium text-[#f4efe1]">
                {isArabic
                  ? isLoadingPrayerTimes
                    ? `جارٍ جلب مواقيت الصلاة في ${city}...`
                    : `مواقيت الصلاة اليوم في ${city}`
                  : isLoadingPrayerTimes
                    ? `Loading prayer times for ${city}...`
                    : `Today's prayer times in ${city}`}
              </h2>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-medium ${
                isLoadingPrayerTimes ? 'bg-[#123e63] text-[#70b8e9]' : 'bg-[#123e35] text-[#51c99a]'
              }`}
            >
              {isLoadingPrayerTimes
                ? isArabic
                  ? 'تحميل'
                  : 'Loading'
                : isArabic
                  ? 'محفوظة على الجهاز'
                  : 'Saved on device'}
            </span>
          </div>

          {/* Loading skeleton */}
          {isLoadingPrayerTimes && (
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
              {Object.entries(prayerLabels).map(([key, labels]) => (
                <div
                  key={key}
                  className="flex h-[68px] flex-col items-center justify-center gap-2 rounded-xl border border-[#173e33] bg-[#10372d]"
                >
                  <span className="text-[10px] text-[#66877a]">
                    {isArabic ? labels.ar : labels.en}
                  </span>

                  <div className="h-[13px] w-10 animate-pulse rounded-full bg-[#205346]" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {isPrayerTimesError && !isLoadingPrayerTimes && (
            <div className="flex min-h-[68px] flex-col items-center justify-center gap-2">
              <p role="alert" className="text-[11px] text-red-400">
                {isArabic
                  ? 'تعذر تحميل مواقيت الصلاة لهذه المدينة.'
                  : 'Unable to load prayer times for this city.'}
              </p>

              <button
                type="button"
                onClick={() => void refetchPrayerTimes()}
                className="text-[11px] font-medium text-[#6CC4A1] underline"
              >
                {isArabic ? 'إعادة المحاولة' : 'Try again'}
              </button>
            </div>
          )}

          {/* Loaded prayer times */}
          {prayerTimes && !isLoadingPrayerTimes && (
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">
              {Object.entries(prayerLabels).map(([key, labels]) => {
                const time = prayerTimes[key as keyof typeof prayerTimes];

                return (
                  <div
                    key={key}
                    className="flex h-[68px] flex-col items-center justify-center gap-2 rounded-xl border border-[#173e33] bg-[#10372d]"
                  >
                    <span className="text-[10px] text-[#66877a]">
                      {isArabic ? labels.ar : labels.en}
                    </span>

                    <span dir="ltr" className="text-[14px] font-medium text-[#f4efe1] tabular-nums">
                      {time?.split(' ')[0] ?? '--:--'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
