import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { ApiError } from '@/shared/api/api-error';
import { applyServerErrors } from '@/shared/lib/apply-server-errors';

import type { Goal, GoalType, CreateGoalPayload } from '../types';

const goalSchema = z.object({
  title: z.string().trim().min(1, 'titleRequired'),
  description: z.string(),
  type: z.enum(['DAILY', 'CUMULATIVE']),
  unit: z.string().trim().min(1, 'unitRequired'),
  targetValue: z.coerce.number().positive('targetValueRequired'),
  reminderTime: z
    .string()
    .refine((value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value), 'invalidReminderTime'),
});

type GoalFormValues = z.output<typeof goalSchema>;

interface GoalFormProps {
  initialValues?: Goal;
  onSubmit: (payload: CreateGoalPayload) => void | Promise<void>;
  onCancel: () => void;
  isPending?: boolean;
}

export function GoalForm({ initialValues, onSubmit, onCancel, isPending = false }: GoalFormProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');
  const isEditing = Boolean(initialValues);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<z.input<typeof goalSchema>, unknown, GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: initialValues?.title ?? '',
      description: initialValues?.description ?? '',
      type: initialValues?.type ?? 'DAILY',
      unit: initialValues?.unit ?? '',
      targetValue: initialValues?.targetValue ?? 1,
      reminderTime: initialValues?.reminderTime ?? '',
    },
  });

  const selectedType = useWatch({
    control,
    name: 'type',
  });

  const handleFormSubmit = async (values: GoalFormValues) => {
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim() || null,
        type: values.type,
        unit: values.unit.trim(),
        targetValue: values.targetValue,
        reminderTime: values.reminderTime || null,
      });
    } catch (error) {
      if (error instanceof ApiError && applyServerErrors({ setError }, error)) {
        return;
      }

      throw error;
    }
  };

  const inputClassName =
    'w-full rounded-xl border border-[#21463c] bg-[#0a1c17] px-4 py-3 text-sm text-[#f4f0df] outline-none transition-colors placeholder:text-[#71877d] focus:border-[#299b78]';

  const labelClassName = 'mb-2 block text-sm text-[#a6b8ae]';

  const errorClassName = 'mt-1 text-xs text-red-400';

  const getErrorMessage = (message?: string) => {
    if (!message) return null;

    const messages: Record<string, string> = {
      titleRequired: t('goals.titleRequired'),
      unitRequired: t('goals.unitRequired'),
      targetValueRequired: t('goals.targetValueRequired'),
      invalidReminderTime: t('goals.invalidReminderTime'),
    };

    return messages[message] ?? message;
  };

  const selectType = (type: GoalType) => {
    setValue('type', type, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <form
      dir={isArabic ? 'rtl' : 'ltr'}
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-5"
    >
      <div>
        <label className={labelClassName}>{t('goals.goalTitle')}</label>
        <input
          {...register('title')}
          placeholder={t('goals.goalTitlePlaceholder')}
          className={inputClassName}
        />
        {errors.title && <p className={errorClassName}>{getErrorMessage(errors.title.message)}</p>}
      </div>

      <div>
        <label className={labelClassName}>{t('goals.description')}</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder={t('goals.descriptionPlaceholder')}
          className={`${inputClassName} resize-none`}
        />
      </div>

      <div>
        <label className={labelClassName}>{t('goals.type')}</label>

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#21463c] bg-[#0a1c17] p-1">
          <button
            type="button"
            onClick={() => selectType('DAILY')}
            aria-pressed={selectedType === 'DAILY'}
            className={`rounded-lg border px-3 py-3 text-center transition-colors ${
              selectedType === 'DAILY'
                ? 'border-[#299b78] bg-[#174237] text-[#55c49b]'
                : 'border-transparent text-[#a6b8ae] hover:bg-[#11302a]'
            }`}
          >
            <span className="block text-sm font-medium">{t('goals.daily')}</span>
            <span className="mt-1 block text-xs text-[#71877d]">{t('goals.dailyDescription')}</span>
          </button>

          <button
            type="button"
            onClick={() => selectType('CUMULATIVE')}
            aria-pressed={selectedType === 'CUMULATIVE'}
            className={`rounded-lg border px-3 py-3 text-center transition-colors ${
              selectedType === 'CUMULATIVE'
                ? 'border-[#299b78] bg-[#174237] text-[#55c49b]'
                : 'border-transparent text-[#a6b8ae] hover:bg-[#11302a]'
            }`}
          >
            <span className="block text-sm font-medium">{t('goals.cumulative')}</span>
            <span className="mt-1 block text-xs text-[#71877d]">
              {t('goals.cumulativeDescription')}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClassName}>{t('goals.unit')}</label>
          <input
            {...register('unit')}
            placeholder={t('goals.unitPlaceholder')}
            className={inputClassName}
          />
          {errors.unit && <p className={errorClassName}>{getErrorMessage(errors.unit.message)}</p>}
        </div>

        <div>
          <label className={labelClassName}>{t('goals.targetValue')}</label>
          <input
            {...register('targetValue')}
            type="number"
            min="0"
            step="any"
            className={inputClassName}
          />
          {errors.targetValue && (
            <p className={errorClassName}>{getErrorMessage(errors.targetValue.message)}</p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClassName}>{t('goals.reminderTime')}</label>
        <input {...register('reminderTime')} type="time" className={inputClassName} />
        {errors.reminderTime && (
          <p className={errorClassName}>{getErrorMessage(errors.reminderTime.message)}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#299b78] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#238767] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? t('goals.saving') : isEditing ? t('goals.saveChanges') : t('goals.saveGoal')}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-xl border border-[#315b4e] px-6 py-3 text-sm font-medium text-[#d5e0d9] transition-colors hover:bg-[#21463c] disabled:opacity-60"
        >
          {t('goals.cancel')}
        </button>
      </div>
    </form>
  );
}
