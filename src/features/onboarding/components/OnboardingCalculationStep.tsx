import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getCalculationMethods } from '@/features/onboarding/api';
import type { OnboardingFormValues } from '@/features/onboarding/components/OnboardingStepper';

export default function OnboardingCalculationStep() {
  const { i18n } = useTranslation();

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<OnboardingFormValues>();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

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
            required: isArabic ? 'يرجى اختيار طريقة الحساب' : 'Please select a calculation method',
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

      <div className="space-y-2">
        <label className="block text-[12px] text-[#afc3ba]">
          {isArabic ? 'تعديل التاريخ الهجري' : 'Hijri adjustment'}
        </label>

        <div
          role="group"
          aria-label={isArabic ? 'تعديل التاريخ الهجري' : 'Hijri adjustment'}
          className="grid grid-cols-3 gap-2"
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
                className={`flex h-[42px] items-center justify-center rounded-xl border text-[12px] font-medium transition-colors ${
                  isSelected
                    ? 'border-[#d6aa42] bg-[#d6aa42] text-[#18271e]'
                    : 'border-[#21463c] bg-[#0c2520] text-[#afc3ba] hover:bg-[#174237]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="flex items-start gap-1.5 text-[10px] leading-4 text-[#718f82]">
          <span className="text-[13px]">ⓘ</span>
          {isArabic
            ? 'استخدم هذا التعديل إذا بدأت بداية رمضان في بلدك قبل أو بعد التقويم بيوم واحد.'
            : 'Use this if Ramadan starts a day earlier or later in your country.'}
        </p>
      </div>
    </section>
  );
}
