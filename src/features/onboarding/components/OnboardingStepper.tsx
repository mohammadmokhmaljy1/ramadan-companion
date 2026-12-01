import { useEffect, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';

export interface OnboardingFormValues {
  country: string;
  city: string;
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

  const stepParam = Number(searchParams.get('step'));

  const methods = useForm<OnboardingFormValues>({
    defaultValues: {
      country: '',
      city: '',
    },
    shouldUnregister: false,
  });

  useEffect(() => {
    if (steps.length === 0 || stepParam === 1) return;

    setSearchParams(
      (previous) => {
        const updated = new URLSearchParams(previous);
        updated.set('step', '1');
        return updated;
      },
      { replace: true },
    );
  }, [stepParam, setSearchParams, steps.length]);

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  async function handleNext() {
    await methods.trigger(['country', 'city']);
  }

  if (steps.length === 0) return null;

  return (
    <FormProvider {...methods}>
      <div
        dir={isArabic ? 'rtl' : 'ltr'}
        className="relative flex min-h-screen flex-col justify-center overflow-hidden px-4 py-8 sm:px-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #d2a747 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />

        <section className="relative mx-auto w-full max-w-[760px] overflow-hidden rounded-3xl border border-[#2f5e51] bg-[#11302a] shadow-2xl shadow-black/20">
          <div className="relative border-b border-[#21463c] px-5 pt-8 pb-6 sm:px-8">
            <p
              className="absolute top-5 left-5 text-xs font-semibold text-[#d2a747] sm:left-8"
              dir="auto"
            >
              {isArabic ? 'الخطوة 1 من 3' : 'Step 1 of 3'}
            </p>

            <header className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-12 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 64 64" className="size-12" aria-hidden="true">
                    <path
                      transform="translate(40 0) scale(-1 1)"
                      d="M23.5 2.5C13.2 2.5 4.8 10.9 4.8 21.2c0 10.3 8.4 18.7 18.7 18.7 6.3 0 11.9-3.1 15.3-8.1-2 1-4.3 1.5-6.8 1.5-9.7 0-17.6-7.9-17.6-17.6 0-5.2 2.3-9.8 5.9-12.9 1-.2 2.1-.3 3.2-.3Z"
                      fill="#e2be69"
                    />
                  </svg>
                </div>

                <div className="text-start">
                  <p className="text-lg font-bold text-[#f4efe1]">
                    {isArabic ? 'رفيق رمضان' : 'Ramadan Companion'}
                  </p>
                  <p className="text-xs text-[#6f8c81]">
                    {isArabic ? 'Ramadan Companion' : 'Your Ramadan journey starts here'}
                  </p>
                </div>
              </div>
            </header>

            <div
              className="mt-7 flex gap-2"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={steps.length}
              aria-valuenow={1}
              aria-label={isArabic ? 'الخطوة 1 من 3' : 'Step 1 of 3'}
            >
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    index === 0 ? 'bg-[#d2a747]' : 'bg-[#21463c]'
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 hidden items-center justify-between sm:flex">
              {steps.map((step, index) => (
                <span
                  key={index}
                  className={`text-xs ${
                    index === 0 ? 'font-semibold text-[#e2be69]' : 'text-[#6f8c81]'
                  }`}
                >
                  {step.label}
                </span>
              ))}
            </div>
          </div>

          <main className="px-5 py-7 sm:px-8 sm:py-9">{steps[0]?.content}</main>

          <footer className="sticky bottom-0 flex justify-end bg-transparent px-5 pt-0 pb-8 sm:px-8">
            <button
              type="button"
              onClick={() => void handleNext()}
              className="min-h-11 w-fit rounded-xl bg-[#164333] px-5 py-3 text-sm font-semibold text-[#afc3ba] transition-colors hover:bg-[#205440] hover:text-white"
            >
              {isArabic ? 'التالي' : 'Next'}
            </button>
          </footer>
        </section>
      </div>
    </FormProvider>
  );
}
