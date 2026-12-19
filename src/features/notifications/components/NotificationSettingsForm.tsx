import { Controller, FormProvider, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Bell, Smartphone } from 'lucide-react';

import { Switch } from '@/shared/ui/switch';
import { useNotificationSettingsForm } from '@/features/notifications/hooks/useNotificationSettingsForm';
import { useSaveNotificationSettings } from '@/features/notifications/hooks/useSaveNotificationSettings';

const MINUTES_OPTIONS = [0, 5, 10, 15, 30, 45, 60, 90, 120];

const REMINDER_TRANSLATION_KEYS: Record<string, string> = {
  SUHOOR: 'settings.reminders.types.suhoor',
  IFTAR: 'settings.reminders.types.iftar',
  FAJR: 'settings.reminders.types.fajr',
  DHUHR: 'settings.reminders.types.dhuhr',
  ASR: 'settings.reminders.types.asr',
  MAGHRIB: 'settings.reminders.types.maghrib',
  ISHA: 'settings.reminders.types.isha',
  QURAN_WIRD: 'settings.reminders.types.quranWird',
};

export default function NotificationSettingsForm() {
  const { t, i18n } = useTranslation();
  const { form, reminderTypes, isLoading, isError, refetch } = useNotificationSettingsForm();

  const saveSettings = useSaveNotificationSettings();

  const { fields } = useFieldArray({
    control: form.control,
    name: 'reminders',
  });

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await saveSettings.mutateAsync(values);
    } catch {
      // The mutation error is displayed by the form.
    }
  });

  const resetToDefaults = () => {
    const currentReminders = form.getValues('reminders');

    form.reset(
      {
        reminders: currentReminders.map((reminder) => {
          const reminderType = reminderTypes.find((type) => type.id === reminder.reminderTypeId);

          return {
            ...reminder,
            minutesBefore: reminderType?.defaultMinutesBefore ?? reminder.minutesBefore,
          };
        }),
      },
      { keepDefaultValues: true },
    );

    saveSettings.reset();
  };

  if (isLoading) {
    return <p className="text-sm text-[#afc3ba]">{t('common.loading')}</p>;
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-red-400">
          {t('settings.reminders.loadError')}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="text-sm text-[#6CC4A1] underline"
        >
          {t('errors.retry')}
        </button>
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-5" dir={isArabic ? 'rtl' : 'ltr'}>
        <div className="flex flex-col gap-3 rounded-2xl border border-[#21463c] bg-[#0c2520] p-4 sm:flex-row sm:items-center">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173b33] text-[#6cc4a1]">
            <Smartphone size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-[#f4efe1]">{t('settings.reminders.deviceTitle')}</h3>
            <p className="mt-1 text-sm text-[#afc3ba]">
              {t('settings.reminders.deviceDescription')}
            </p>
          </div>

          <span className="w-fit rounded-full border border-[#806b38] bg-[#3b321d] px-3 py-1 text-xs font-medium text-[#e2be69]">
            {t('settings.reminders.comingSoon')}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-[#d2a747]" />
            <h3 className="font-semibold text-[#f4efe1]">{t('settings.reminders.title')}</h3>
          </div>

          <button
            type="button"
            onClick={resetToDefaults}
            className="text-sm font-medium text-[#6cc4a1] transition-colors hover:text-[#9bd9bd]"
          >
            {t('settings.reminders.reset')}
          </button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => {
            const reminderType = reminderTypes.find((type) => type.id === field.reminderTypeId);

            if (!reminderType) return null;

            const isEnabled = form.watch(`reminders.${index}.enabled`);
            const translationKey = REMINDER_TRANSLATION_KEYS[reminderType.code];

            return (
              <div
                key={field.id}
                className={`grid grid-cols-1 gap-4 rounded-2xl border border-[#21463c] bg-[#11302a] p-4 transition-opacity sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.8fr)_minmax(130px,0.6fr)] sm:items-center ${
                  isEnabled ? 'opacity-100' : 'opacity-55'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-[#f4efe1]">
                      {translationKey ? t(translationKey as never) : reminderType.name}
                    </p>
                  </div>

                  <Switch
                    checked={Boolean(isEnabled)}
                    onCheckedChange={(checked) => {
                      form.setValue(`reminders.${index}.enabled`, checked, {
                        shouldDirty: true,
                        shouldTouch: true,
                        shouldValidate: true,
                      });
                    }}
                    aria-label={t('settings.reminders.enableReminder', {
                      name: translationKey ? t(translationKey as never) : reminderType.name,
                    })}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={`reminder-minutes-${field.id}`}
                    className="text-xs text-[#afc3ba]"
                  >
                    {t('settings.reminders.minutesBefore')}
                  </label>

                  <Controller
                    control={form.control}
                    name={`reminders.${index}.minutesBefore`}
                    render={({ field: selectField }) => (
                      <select
                        id={`reminder-minutes-${field.id}`}
                        value={selectField.value}
                        onChange={(event) => selectField.onChange(Number(event.target.value))}
                        disabled={!isEnabled}
                        className="h-10 w-full rounded-lg border border-[#21463c] bg-[#0c2520] px-3 text-sm text-[#f4efe1] outline-none focus:border-[#367b65] disabled:cursor-not-allowed"
                      >
                        {MINUTES_OPTIONS.map((minutes) => (
                          <option key={minutes} value={minutes}>
                            {minutes === 0
                              ? t('settings.reminders.atTime')
                              : t('settings.reminders.minutesValue', {
                                  count: minutes,
                                })}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-start">
                  <span className="text-sm text-[#afc3ba]">{t('settings.reminders.sound')}</span>

                  <Controller
                    control={form.control}
                    name={`reminders.${index}.soundEnabled`}
                    render={({ field: switchField }) => (
                      <Switch
                        size="sm"
                        checked={switchField.value}
                        onCheckedChange={switchField.onChange}
                        disabled={!isEnabled}
                        aria-label={t('settings.reminders.sound')}
                      />
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {saveSettings.isError && (
          <p role="alert" className="text-sm text-red-400">
            {t('settings.reminders.saveError')}
          </p>
        )}

        {saveSettings.isSuccess && (
          <p role="status" className="text-sm text-[#6cc4a1]">
            {t('settings.reminders.saved')}
          </p>
        )}

        <div className="flex justify-end border-t border-[#21463c] pt-4">
          <button
            type="submit"
            disabled={saveSettings.isPending || !form.formState.isDirty}
            className="h-11 rounded-xl bg-[#3fa580] px-6 font-medium text-[#0a1c17] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveSettings.isPending ? t('common.loading') : t('common.save')}
          </button>
        </div>
      </form>
    </FormProvider>
  );
}
