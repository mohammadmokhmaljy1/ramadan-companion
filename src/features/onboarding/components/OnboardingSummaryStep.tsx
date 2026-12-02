import { useQuery } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Bell, CalendarDays, Check, Clock3, MapPin } from 'lucide-react';

import { useAuth } from '@/features/auth/context/useAuth';
import { getCalculationMethods, getRamadanStartDate } from '@/features/onboarding/api';
import type { OnboardingFormValues } from '@/features/onboarding/components/OnboardingStepper';
import { countries } from '@/shared/lib/countries';

function formatAladhanDate(date: string | undefined, isArabic: boolean) {
  if (!date) return '—';

  const [day, month, year] = date.split('-').map(Number);

  if (!day || !month || !year) return date;

  return new Intl.DateTimeFormat(isArabic ? 'ar' : 'en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export default function OnboardingSummaryStep() {
  const { i18n } = useTranslation();
  const { watch } = useFormContext<OnboardingFormValues>();
  const { user } = useAuth();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const country = watch('country');
  const city = watch('city');
  const calculationMethod = watch('calculationMethod');
  const hijriAdjustment = watch('hijriAdjustment');
  const reminders = watch('reminders');

  const { data: calculationMethods = [] } = useQuery({
    queryKey: ['calculation-methods'],
    queryFn: getCalculationMethods,
  });

  const {
    data: ramadanStart,
    isLoading: isLoadingRamadanStart,
    isError: isRamadanStartError,
  } = useQuery({
    queryKey: [
      'onboarding-ramadan-start',
      city?.trim(),
      country,
      calculationMethod,
      hijriAdjustment,
    ],
    queryFn: () =>
      getRamadanStartDate({
        city: city.trim(),
        country,
        calculationMethod,
        hijriAdjustment,
      }),
    enabled: Boolean(country && city?.trim().length >= 2 && calculationMethod > 0),
    staleTime: 1000 * 60 * 60,
    retry: 1,
  });

  const selectedMethod = calculationMethods.find((method) => method.id === calculationMethod);

  const selectedCountry = countries.find((item) => item.code === country);

  const countryName = selectedCountry
    ? isArabic
      ? selectedCountry.nameAr
      : selectedCountry.nameEn
    : country;

  const enabledRemindersCount = Object.values(reminders ?? {}).filter(
    (reminder) => reminder.enabled,
  ).length;

  const firstName = user?.fullName?.trim().split(/\s+/)[0];

  const ramadanDateLabel = isLoadingRamadanStart
    ? isArabic
      ? 'جارٍ الحساب...'
      : 'Calculating...'
    : isRamadanStartError
      ? isArabic
        ? 'تعذر تحميل التاريخ'
        : 'Could not load date'
      : formatAladhanDate(ramadanStart, isArabic);

  const summaryItems = [
    {
      label: isArabic ? 'المدينة' : 'City',
      value: [city, countryName].filter(Boolean).join('، ') || '—',
      icon: MapPin,
    },
    {
      label: isArabic ? 'طريقة الحساب' : 'Calculation method',
      value: selectedMethod?.name ?? '—',
      icon: Clock3,
    },
    {
      label: isArabic ? 'التذكيرات' : 'Reminders',
      value: isArabic ? `${enabledRemindersCount} مفعّلة` : `${enabledRemindersCount} enabled`,
      icon: Bell,
    },
    {
      label: isArabic ? 'بداية رمضان' : 'Ramadan start',
      value: ramadanDateLabel,
      icon: CalendarDays,
    },
  ];

  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className="mx-auto flex w-full max-w-xl flex-col items-center text-center"
    >
      <div className="mb-4 flex size-16 items-center justify-center rounded-full border border-[#d6aa42]/50 bg-[#d6aa42]/10 shadow-[0_0_24px_rgba(214,170,66,0.14)]">
        <Check className="size-7 text-[#e3bd5c]" strokeWidth={1.8} />
      </div>

      <h2 className="mb-1.5 text-xl font-bold text-[#f4efe1] sm:text-2xl">
        {isArabic
          ? `كل شيء جاهز${firstName ? ` يا ${firstName}` : ''}!`
          : `Everything is ready${firstName ? `, ${firstName}` : ''}!`}
      </h2>

      <p className="mb-6 max-w-md text-[12px] leading-5 text-[#8ea89d]">
        {isArabic
          ? 'راجع إعداداتك قبل البدء، ويمكنك تغييرها لاحقًا من الإعدادات.'
          : 'Review your settings before getting started. You can change them later.'}
      </p>

      <div className="w-full overflow-hidden rounded-2xl border border-[#1e463a] bg-[#0b2821] text-start">
        {summaryItems.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className={`flex items-center gap-3.5 px-4 py-3.5 sm:px-5 ${
                index !== summaryItems.length - 1 ? 'border-b border-[#193d33]' : ''
              }`}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#143a30] text-[#d6aa42]">
                <Icon className="size-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] leading-4 text-[#6d8d80]">{item.label}</p>
                <p className="truncate text-[13px] leading-5 font-semibold text-[#eef3ee]">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-[11px] leading-5 text-[#769487]">
        {isArabic
          ? 'أنت الآن مستعد لرحلة رمضانية مليئة بالخير. اضغط على ابدأ للانتقال إلى الصفحة الرئيسية.'
          : 'You are ready for a meaningful Ramadan journey. Press Start to continue to the home page.'}
      </p>
    </section>
  );
}
