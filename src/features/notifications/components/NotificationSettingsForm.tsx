import { useEffect, useState } from 'react';
import { Controller, FormProvider, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Bell, Smartphone } from 'lucide-react';

import { sendTestNotification } from '@/features/notifications/api';
import {
  getPermission,
  isPushSupported,
  needsIosInstallation,
  subscribeToPush,
  unsubscribeFromPush,
} from '@/features/notifications/push';
import { useNotificationSettingsForm } from '@/features/notifications/hooks/useNotificationSettingsForm';
import { useSaveNotificationSettings } from '@/features/notifications/hooks/useSaveNotificationSettings';
import { Switch } from '@/shared/ui/switch';

import { ApiError } from '@/shared/api/api-error';
import { applyServerErrors } from '@/shared/lib/apply-server-errors';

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

type PushStatus = 'unsupported' | 'ios-install' | 'denied' | 'enabled' | 'inactive';

export default function NotificationSettingsForm() {
  const { t, i18n } = useTranslation();
  const { form, reminderTypes, isLoading, isError, refetch } = useNotificationSettingsForm();

  const saveSettings = useSaveNotificationSettings();

  const [pushStatus, setPushStatus] = useState<PushStatus>('inactive');
  const [isPushLoading, setIsPushLoading] = useState(false);
  const [isTestLoading, setIsTestLoading] = useState(false);
  const [pushError, setPushError] = useState(false);
  const [testSent, setTestSent] = useState(false);

  const { fields } = useFieldArray({
    control: form.control,
    name: 'items',
  });

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  useEffect(() => {
    let cancelled = false;

    async function checkPushStatus() {
      if (needsIosInstallation()) {
        setPushStatus('ios-install');
        return;
      }

      if (!isPushSupported()) {
        setPushStatus('unsupported');
        return;
      }

      const permission = getPermission();

      if (permission === 'denied') {
        setPushStatus('denied');
        return;
      }

      if (permission !== 'granted') {
        setPushStatus('inactive');
        return;
      }

      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (!cancelled) {
          setPushStatus(subscription ? 'enabled' : 'inactive');
        }
      } catch {
        if (!cancelled) {
          setPushStatus('inactive');
        }
      }
    }

    void checkPushStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await saveSettings.mutateAsync({
        items: values.items.map((item) => ({
          reminderTypeId: item.reminderType.id,
          isEnabled: item.isEnabled,
          minutesBefore: item.minutesBefore,
          playSound: item.playSound,
        })),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        applyServerErrors(form, error);
      }
    }
  });

  const resetToDefaults = () => {
    const currentItems = form.getValues('items');

    form.reset(
      {
        items: currentItems.map((item) => {
          const reminderType = reminderTypes.find((type) => type.id === item.reminderType.id);

          return {
            ...item,
            minutesBefore: reminderType?.defaultMinutesBefore ?? item.minutesBefore,
          };
        }),
      },
      { keepDefaultValues: true },
    );

    saveSettings.reset();
  };

  const enablePush = async () => {
    setIsPushLoading(true);
    setPushError(false);
    setTestSent(false);

    try {
      await subscribeToPush();
      setPushStatus('enabled');
    } catch {
      if (needsIosInstallation()) {
        setPushStatus('ios-install');
      } else if (getPermission() === 'denied') {
        setPushStatus('denied');
      }

      setPushError(true);
    } finally {
      setIsPushLoading(false);
    }
  };

  const disablePush = async () => {
    setIsPushLoading(true);
    setPushError(false);
    setTestSent(false);

    try {
      await unsubscribeFromPush();
      setPushStatus('inactive');
    } catch {
      setPushError(true);

      // Check whether the browser subscription was removed locally.
      if (isPushSupported()) {
        try {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.getSubscription();

          if (!subscription) {
            setPushStatus('inactive');
          }
        } catch {
          // Keep the current status if the local subscription cannot be checked.
        }
      }
    } finally {
      setIsPushLoading(false);
    }
  };

  const sendTest = async () => {
    setIsTestLoading(true);
    setPushError(false);
    setTestSent(false);

    try {
      await sendTestNotification();
      setTestSent(true);
    } catch {
      setPushError(true);
    } finally {
      setIsTestLoading(false);
    }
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
        <div className="space-y-3 rounded-2xl border border-[#21463c] bg-[#0c2520] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#173b33] text-[#6cc4a1]">
              <Smartphone size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#f4efe1]">
                {t('settings.reminders.deviceTitle')}
              </h3>
              <p className="mt-1 text-sm text-[#afc3ba]">
                {t('settings.reminders.deviceDescription')}
              </p>
            </div>

            <span className="w-fit rounded-full border border-[#21463c] bg-[#173b33] px-3 py-1 text-xs font-medium text-[#6cc4a1]">
              {t(`settings.reminders.pushStatus.${pushStatus}`)}
            </span>
          </div>

          {pushStatus === 'denied' && (
            <p className="text-sm text-amber-300">{t('settings.reminders.pushPermissionDenied')}</p>
          )}

          {pushStatus === 'ios-install' && (
            <p className="text-sm text-amber-300">{t('settings.reminders.pushIosInstall')}</p>
          )}

          {pushStatus === 'enabled' && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void sendTest()}
                disabled={isTestLoading || isPushLoading}
                className="h-10 rounded-xl border border-[#367b65] px-4 text-sm font-medium text-[#6cc4a1] transition-colors hover:bg-[#173b33] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isTestLoading ? t('common.loading') : t('settings.reminders.sendTestNotification')}
              </button>

              <button
                type="button"
                onClick={() => void disablePush()}
                disabled={isPushLoading || isTestLoading}
                className="h-10 rounded-xl border border-[#806b38] px-4 text-sm font-medium text-[#e2be69] transition-colors hover:bg-[#3b321d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPushLoading ? t('common.loading') : t('settings.reminders.disablePush')}
              </button>
            </div>
          )}

          {pushStatus === 'inactive' && (
            <button
              type="button"
              onClick={() => void enablePush()}
              disabled={isPushLoading}
              className="h-10 rounded-xl bg-[#3fa580] px-5 text-sm font-medium text-[#0a1c17] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPushLoading ? t('common.loading') : t('settings.reminders.enablePush')}
            </button>
          )}

          {pushError && (
            <p role="alert" className="text-sm text-red-400">
              {t('settings.reminders.pushError')}
            </p>
          )}

          {testSent && (
            <p role="status" className="text-sm text-[#6cc4a1]">
              {t('settings.reminders.testNotificationSent')}
            </p>
          )}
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
            const reminderType = field.reminderType;
            const isEnabled = form.watch(`items.${index}.isEnabled`);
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
                      form.setValue(`items.${index}.isEnabled`, checked, {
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
                    name={`items.${index}.minutesBefore`}
                    render={({ field: minutesField, fieldState }) => (
                      <>
                        <input
                          id={`reminder-minutes-${field.id}`}
                          type="number"
                          min={0}
                          step={1}
                          value={minutesField.value}
                          onChange={(event) => {
                            const value = event.target.value;
                            minutesField.onChange(value === '' ? 0 : Number(value));
                          }}
                          disabled={!isEnabled}
                          aria-invalid={Boolean(fieldState.error)}
                          className="h-10 w-full rounded-lg border border-[#21463c] bg-[#0c2520] px-3 text-sm text-[#f4efe1] outline-none focus:border-[#367b65] disabled:cursor-not-allowed"
                        />

                        {fieldState.error?.message && (
                          <p role="alert" className="text-xs text-red-400">
                            {fieldState.error.message}
                          </p>
                        )}
                      </>
                    )}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-start">
                  <span className="text-sm text-[#afc3ba]">{t('settings.reminders.sound')}</span>

                  <Controller
                    control={form.control}
                    name={`items.${index}.playSound`}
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
