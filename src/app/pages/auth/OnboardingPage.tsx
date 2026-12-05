import { useTranslation } from 'react-i18next';

import OnboardingCalculationStep from '@/features/onboarding/components/OnboardingCalculationStep';
import OnboardingLocationStep from '@/features/onboarding/components/OnboardingLocationStep';
import OnboardingStepper from '@/features/onboarding/components/OnboardingStepper';
import OnboardingSummaryStep from '@/features/onboarding/components/OnboardingSummaryStep';

export default function OnboardingPage() {
  const { i18n } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const steps = [
    {
      label: isArabic ? 'الموقع' : 'Location',
      content: <OnboardingLocationStep />,
    },
    {
      label: isArabic ? 'طريقة الحساب' : 'Calculation',
      content: <OnboardingCalculationStep />,
    },
    {
      label: isArabic ? 'جاهز' : 'Ready',
      content: <OnboardingSummaryStep />,
    },
  ];

  return <OnboardingStepper steps={steps} />;
}
