import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getCalculationMethods } from '@/shared/api/location-prayer';
import type { LocationPrayerFormValues } from '@/shared/types/location-prayer';

export default function PrayerCalculationFields() {
  const { t } = useTranslation();

  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LocationPrayerFormValues>();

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
    { value: -1 as const, label: `-1 ${t('settings.day')}` },
    { value: 0 as const, label: '0' },
    { value: 1 as const, label: `+1 ${t('settings.day')}` },
  ];

  return (
    <>
      <div className="space-y-1.5">
        <label htmlFor="calculationMethod" className="block text-[12px] text-[#afc3ba]">
          {t('settings.calculationMethod')}
        </label>

        <select
          id="calculationMethod"
          aria-invalid={Boolean(errors.calculationMethod)}
          disabled={isLoadingMethods || isMethodsError}
          className="h-[48px] w-full rounded-xl border border-[#21463c] bg-[#0c2520] px-4 text-[13px] text-[#f4efe1] focus:border-[#367b65] focus:ring-1 focus:ring-[#367b65] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          {...register('calculationMethod', {
            valueAsNumber: true,
            required: t('settings.calculationMethodRequired') as string,
          })}
        >
          {isLoadingMethods ? (
            <option value="">{t('common.loading')}</option>
          ) : (
            <>
              <option value="">{t('settings.calculationMethodRequired')}</option>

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
              {t('settings.calculationMethodsError')}
            </p>

            <button
              type="button"
              onClick={() => void refetchMethods()}
              className="text-[11px] text-[#6CC4A1] underline"
            >
              {t('errors.retry')}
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
        <label className="block text-[12px] text-[#afc3ba]">{t('settings.hijriAdjustment')}</label>

        <div
          role="group"
          aria-label={t('settings.hijriAdjustment')}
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
          {t('settings.hijriAdjustmentDescription')}
        </p>
      </div>
    </>
  );
}
