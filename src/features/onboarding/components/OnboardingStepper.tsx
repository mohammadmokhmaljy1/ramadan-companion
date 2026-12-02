import { Fragment, useCallback, useEffect, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useAuth } from '@/features/auth/context/useAuth';
import { saveOnboardingSettings } from '@/features/onboarding/api';
import type { OnboardingSettingsPayload } from '@/features/onboarding/api';
import { queryClient } from '@/shared/api/query-client';
import { ApiError } from '@/shared/api/api-error';

export type ReminderKey =
  'adhan' | 'taraweeh' | 'suhoor' | 'qiyam' | 'imsak' | 'adhkar' | 'iftar' | 'quran';

export interface ReminderSetting {
  enabled: boolean;
  timing: string;
}

export type ReminderSettings = Record<ReminderKey, ReminderSetting>;

export interface OnboardingFormValues {
  country: string;
  city: string;
  calculationMethod: number;
  reminders: ReminderSettings;
  soundEnabled: boolean;
  hijriAdjustment: -1 | 0 | 1;
}

interface OnboardingStep {
  label: string;
  content: ReactNode;
}

interface OnboardingStepperProps {
  steps: OnboardingStep[];
}

export default function OnboardingStepper({ steps }: OnboardingStepperProps) {
  const { i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOnboarding } = useAuth();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const stepParam = searchParams.get('step');
  const parsedStep = stepParam === null ? 1 : Number(stepParam);

  const currentStep =
    Number.isInteger(parsedStep) && parsedStep >= 1 && parsedStep <= steps.length ? parsedStep : 1;

  const methods = useForm<OnboardingFormValues>({
    defaultValues: {
      country: '',
      city: '',
      calculationMethod: 1,
      hijriAdjustment: 0,
      reminders: {
        adhan: { enabled: true, timing: 'at-time' },
        taraweeh: { enabled: true, timing: '20' },
        suhoor: { enabled: true, timing: '45' },
        qiyam: { enabled: false, timing: '60' },
        imsak: { enabled: true, timing: '10' },
        adhkar: { enabled: true, timing: '15' },
        iftar: { enabled: true, timing: '5' },
        quran: { enabled: true, timing: '21:00' },
      },
      soundEnabled: false,
    },
    shouldUnregister: false,
  });

  // Normalize missing or invalid step values without adding history entries.
  useEffect(() => {
    if (steps.length === 0 || stepParam === String(currentStep)) return;

    setSearchParams(
      (previous) => {
        const updated = new URLSearchParams(previous);
        updated.set('step', String(currentStep));
        return updated;
      },
      { replace: true },
    );
  }, [stepParam, currentStep, setSearchParams, steps.length]);

  // User navigation must create history entries so browser Back works.
  const setStep = useCallback(
    (step: number) => {
      setSearchParams((previous) => {
        const updated = new URLSearchParams(previous);
        updated.set('step', String(step));
        return updated;
      });
    },
    [setSearchParams],
  );

  const saveMutation = useMutation({
    mutationFn: (payload: OnboardingSettingsPayload) => saveOnboardingSettings(payload),

    onSuccess: async () => {
      completeOnboarding();

      await queryClient.invalidateQueries({
        queryKey: ['today'],
      });

      toast.success(isArabic ? 'مرحبًا بك في رفيق رمضان!' : 'Welcome to Ramadan Companion!');

      await navigate('/');
    },

    onError: (error: Error) => {
      if (error instanceof ApiError && error.status === 400 && error.code === 'VALIDATION_ERROR') {
        methods.setError('city', {
          type: 'server',
          message: isArabic
            ? 'اسم المدينة غير صالح. يرجى التحقق منه.'
            : 'Invalid city. Please check the city name.',
        });

        setStep(1);
      }
    },
  });

  async function handleNext() {
    if (currentStep === 1) {
      const isValid = await methods.trigger(['country', 'city']);
      if (!isValid) return;
    }

    if (currentStep === 2) {
      const isValid = await methods.trigger(['calculationMethod']);
      if (!isValid) return;
    }

    if (currentStep < steps.length) {
      setStep(currentStep + 1);
    }
  }

  function handleBack() {
    if (currentStep > 1 && !saveMutation.isPending) {
      setStep(currentStep - 1);
    }
  }

  function handleStart() {
    const values = methods.getValues();

    const payload: OnboardingSettingsPayload = {
      country: values.country,
      city: values.city.trim(),
      calculationMethod: values.calculationMethod,
      hijriAdjustment: values.hijriAdjustment,
    };

    saveMutation.mutate(payload);
  }

  if (steps.length === 0) return null;

  const isLastStep = currentStep === steps.length;

  return (
    <FormProvider {...methods}>
      <div className="mx-auto w-full max-w-[760px] px-4 py-8 sm:px-6 sm:py-10">
        <section dir={isArabic ? 'rtl' : 'ltr'} className="flex w-full flex-col">
          {/* Header */}
          <header className="shrink-0">
            <div className="flex h-[54px] items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden="true">
                  <path
                    transform="translate(40 0) scale(-1 1)"
                    d="M23.5 2.5C13.2 2.5 4.8 10.9 4.8 21.2c0 10.3 8.4 18.7 18.7 18.7 6.3 0 11.9-3.1 15.3-8.1-2 1-4.3 1.5-6.8 1.5-9.7 0-17.6-7.9-17.6-17.6 0-5.2 2.3-9.8 5.9-12.9 1-.2 2.1-.3 3.2-.3Z"
                    fill="var(--gold-400)"
                  />
                </svg>

                <div className="min-w-0 text-start">
                  <p className="text-gold-400 truncate text-base leading-6 font-bold sm:text-[18px]">
                    {isArabic ? 'رفيق رمضان' : 'Ramadan Companion'}
                  </p>
                  <p dir="ltr" className="text-muted-foreground truncate text-[10px] leading-4">
                    Ramadan Companion
                  </p>
                </div>
              </div>
              <div className="mb-4 text-start">
                <span className="text-muted-foreground text-[11px] font-medium">
                  {isArabic
                    ? `الخطوة ${currentStep} من ${steps.length}`
                    : `Step ${currentStep} of ${steps.length}`}
                </span>
              </div>
            </div>

            {/* Stepper */}
            <nav
              aria-label={isArabic ? 'خطوات الإعداد' : 'Setup steps'}
              className="border-border-subtle mt-6 flex min-h-[42px] w-full min-w-0 items-center justify-between gap-2 border-b pb-5 sm:mt-7 sm:gap-3 sm:pb-6"
            >
              {steps.map((step, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isCompleted = stepNumber < currentStep;

                return (
                  <Fragment key={step.label}>
                    <div className="flex min-w-0 shrink items-center gap-1.5 sm:gap-2">
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold sm:size-7 ${
                          isActive
                            ? 'bg-accent text-accent-foreground'
                            : isCompleted
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-muted-foreground'
                        }`}
                      >
                        {stepNumber}
                      </span>

                      <span
                        className={`hidden truncate text-[11px] sm:inline sm:text-[12px] ${
                          isActive
                            ? 'text-gold-400 font-semibold'
                            : isCompleted
                              ? 'text-foreground'
                              : 'text-muted-foreground'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>

                    {index < steps.length - 1 && (
                      <div className="bg-border-subtle h-[1.5px] min-w-3 flex-1 sm:min-w-8" />
                    )}
                  </Fragment>
                );
              })}
            </nav>
          </header>

          {/* Main content */}
          <main className="min-h-0 w-full min-w-0 flex-1 py-6">
            {steps[currentStep - 1]?.content}
          </main>

          {/* Footer */}
          <footer className="flex shrink-0 items-center justify-between pt-2">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={saveMutation.isPending}
                className="text-primary-500 hover:bg-secondary min-h-11 rounded-xl px-5 text-[13px] font-semibold transition-colors disabled:opacity-50"
              >
                {isArabic ? 'رجوع' : 'Back'}
              </button>
            ) : (
              <div />
            )}

            {isLastStep ? (
              <button
                type="button"
                onClick={handleStart}
                disabled={saveMutation.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary-600 focus-visible:outline-gold-400 min-h-[42px] min-w-[78px] rounded-xl px-6 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveMutation.isPending
                  ? isArabic
                    ? 'جارٍ الحفظ...'
                    : 'Saving...'
                  : isArabic
                    ? 'ابدأ رحلتك'
                    : 'Start'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleNext()}
                className="bg-primary text-primary-foreground hover:bg-primary-600 focus-visible:outline-gold-400 min-h-[42px] min-w-[78px] rounded-xl px-6 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {isArabic ? 'التالي' : 'Next'}
              </button>
            )}
          </footer>
        </section>
      </div>
    </FormProvider>
  );
}
