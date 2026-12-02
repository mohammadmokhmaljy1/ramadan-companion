import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Volume2 } from 'lucide-react';

import type {
  OnboardingFormValues,
  ReminderKey,
} from '@/features/onboarding/components/OnboardingStepper';

const reminderOptions: {
  key: ReminderKey;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  options: { value: string; labelAr: string; labelEn: string }[];
}[] = [
  {
    key: 'adhan',
    titleAr: 'الأذان لكل صلاة',
    titleEn: 'Adhan for every prayer',
    subtitleAr: 'عند دخول الوقت',
    subtitleEn: 'At prayer time',
    options: [
      { value: 'at-time', labelAr: 'عند دخول الوقت', labelEn: 'At prayer time' },
      { value: 'before-5', labelAr: 'قبل 5 دقائق', labelEn: '5 min before' },
      { value: 'after-5', labelAr: 'بعد 5 دقائق', labelEn: '5 min after' },
    ],
  },
  {
    key: 'suhoor',
    titleAr: 'السحور',
    titleEn: 'Suhoor',
    subtitleAr: 'قبل الفجر',
    subtitleEn: 'Before Fajr',
    options: [
      { value: '45', labelAr: 'قبل 45 د', labelEn: '45 min before' },
      { value: '15', labelAr: 'قبل 15 د', labelEn: '15 min before' },
      { value: '30', labelAr: 'قبل 30 د', labelEn: '30 min before' },
    ],
  },
  {
    key: 'imsak',
    titleAr: 'الإمساك',
    titleEn: 'Imsak',
    subtitleAr: 'قبل الفجر',
    subtitleEn: 'Before Fajr',
    options: [
      { value: '45', labelAr: 'قبل 45 د', labelEn: '45 min before' },
      { value: '15', labelAr: 'قبل 15 د', labelEn: '15 min before' },
      { value: '30', labelAr: 'قبل 30 د', labelEn: '30 min before' },
    ],
  },
  {
    key: 'iftar',
    titleAr: 'الإفطار',
    titleEn: 'Iftar',
    subtitleAr: 'عند أذان المغرب',
    subtitleEn: 'At Maghrib Adhan',
    options: [
      { value: '45', labelAr: 'قبل 45 د', labelEn: '45 min before' },
      { value: '15', labelAr: 'قبل 15 د', labelEn: '15 min before' },
      { value: '30', labelAr: 'قبل 30 د', labelEn: '30 min before' },
    ],
  },
  {
    key: 'taraweeh',
    titleAr: 'صلاة التراويح',
    titleEn: 'Taraweeh',
    subtitleAr: 'بعد العشاء',
    subtitleEn: 'After Isha',
    options: [
      { value: '20', labelAr: 'بعد 20 د', labelEn: '20 min after' },
      { value: '30', labelAr: 'بعد 30 د', labelEn: '30 min after' },
      { value: '45', labelAr: 'بعد 45 د', labelEn: '45 min after' },
    ],
  },
  {
    key: 'qiyam',
    titleAr: 'قيام الليل',
    titleEn: 'Night prayer',
    subtitleAr: 'الثلث الأخير',
    subtitleEn: 'Last third of night',
    options: [
      { value: '60', labelAr: 'قبل 60 د', labelEn: '60 min before' },
      { value: '45', labelAr: 'قبل 45 د', labelEn: '45 min before' },
      { value: '30', labelAr: 'قبل 30 د', labelEn: '30 min before' },
    ],
  },
  {
    key: 'adhkar',
    titleAr: 'أذكار الصباح والمساء',
    titleEn: 'Morning and evening Adhkar',
    subtitleAr: 'بعد الفجر والعصر',
    subtitleEn: 'After Fajr and Asr',
    options: [
      { value: '10', labelAr: 'بعد 10 د', labelEn: '10 min after' },
      { value: '15', labelAr: 'بعد 15 د', labelEn: '15 min after' },
      { value: '20', labelAr: 'بعد 20 د', labelEn: '20 min after' },
    ],
  },
  {
    key: 'quran',
    titleAr: 'ورد القرآن',
    titleEn: 'Quran wird',
    subtitleAr: 'يُلغى تلقائيًا عند إكماله',
    subtitleEn: 'Auto-dismissed once completed',
    options: [
      { value: '20:00', labelAr: '8:00 م', labelEn: '8:00 PM' },
      { value: '21:00', labelAr: '9:00 م', labelEn: '9:00 PM' },
      { value: '22:00', labelAr: '10:00 م', labelEn: '10:00 PM' },
    ],
  },
];

export default function OnboardingRemindersStep() {
  const { i18n } = useTranslation();
  const { watch, setValue } = useFormContext<OnboardingFormValues>();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;
  const reminders = watch('reminders');
  const soundEnabled = watch('soundEnabled');

  function updateReminder(
    key: ReminderKey,
    updates: Partial<OnboardingFormValues['reminders'][ReminderKey]>,
  ) {
    setValue(
      'reminders',
      {
        ...reminders,
        [key]: {
          ...reminders[key],
          ...updates,
        },
      },
      { shouldDirty: true },
    );
  }

  return (
    <section dir={isArabic ? 'rtl' : 'ltr'} className="space-y-5">
      <div className="space-y-1.5 text-start">
        <h1 className="text-[23px] font-bold text-[#f4efe1]">
          {isArabic ? 'متى نذكّرك؟' : 'When should we remind you?'}
        </h1>

        <p className="text-[12px] leading-5 text-[#9eb5ab]">
          {isArabic
            ? 'اختر التذكيرات التي تريدها. تصلك كإشعارات ويندوز حتى لو كان التطبيق مصغّرًا.'
            : 'Choose the reminders you want. They arrive as Windows notifications even when minimized.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {reminderOptions.map((reminder) => {
          const setting = reminders[reminder.key];

          return (
            <div
              key={reminder.key}
              className={`grid min-h-[70px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                setting.enabled
                  ? 'border-[#1d453a] bg-[#0b2922]'
                  : 'border-[#193b32] bg-[#0e2a23] opacity-70'
              }`}
            >
              {/* Enable / disable reminder */}
              <button
                type="button"
                role="switch"
                aria-checked={setting.enabled}
                aria-label={isArabic ? `تفعيل ${reminder.titleAr}` : `Enable ${reminder.titleEn}`}
                onClick={() =>
                  updateReminder(reminder.key, {
                    enabled: !setting.enabled,
                  })
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  setting.enabled ? 'bg-[#278f70]' : 'bg-[#36584d]'
                }`}
              >
                <span
                  className={`absolute top-1 size-4 rounded-full bg-[#e8e8d9] shadow-sm transition-all ${
                    setting.enabled
                      ? isArabic
                        ? 'right-1'
                        : 'left-1'
                      : isArabic
                        ? 'right-6'
                        : 'left-6'
                  }`}
                />
              </button>

              {/* Reminder title and subtitle */}
              <div className="min-w-0 text-start">
                <p className="truncate text-[13px] leading-5 font-semibold text-[#e9eee7]">
                  {isArabic ? reminder.titleAr : reminder.titleEn}
                </p>
                <p className="truncate text-[11px] leading-4 text-[#6d8d80]">
                  {isArabic ? reminder.subtitleAr : reminder.subtitleEn}
                </p>
              </div>

              {/* Timing select */}
              <select
                aria-label={isArabic ? `توقيت ${reminder.titleAr}` : `${reminder.titleEn} timing`}
                value={setting.timing}
                disabled={!setting.enabled}
                onChange={(event) =>
                  updateReminder(reminder.key, {
                    timing: event.target.value,
                  })
                }
                className="h-9 w-[126px] rounded-xl border border-[#21483c] bg-[#12372e] px-2.5 text-[11px] font-medium text-[#c2d5ca] transition-colors outline-none focus:border-[#3da982] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reminder.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {isArabic ? option.labelAr : option.labelEn}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      {/* Sound setting */}
      <div className="flex min-h-[54px] items-center justify-between rounded-2xl border border-[#4a401f]/50 bg-[#38321d] px-4 py-3">
        <button
          type="button"
          role="switch"
          aria-checked={soundEnabled}
          aria-label={isArabic ? 'تشغيل الصوت' : 'Enable sound'}
          onClick={() =>
            setValue('soundEnabled', !soundEnabled, {
              shouldDirty: true,
            })
          }
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            soundEnabled ? 'bg-[#278f70]' : 'bg-[#36584d]'
          }`}
        >
          <span
            className={`absolute top-1 size-4 rounded-full bg-[#e8e8d9] shadow-sm transition-all ${
              soundEnabled ? (isArabic ? 'right-1' : 'left-1') : isArabic ? 'right-6' : 'left-6'
            }`}
          />
        </button>

        <span className="flex items-center gap-2 text-[13px] font-medium text-[#e2bd5e]">
          {isArabic ? 'تشغيل صوت مع إشعار ويندوز' : 'Play sound with Windows notifications'}
          <Volume2 className="size-4 shrink-0" />
        </span>
      </div>
    </section>
  );
}
