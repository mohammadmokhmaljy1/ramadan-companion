import { useTranslation } from 'react-i18next';

import OnboardingLocationStep from '@/features/onboarding/components/OnboardingLocationStep';
import OnboardingStepper from '@/features/onboarding/components/OnboardingStepper';

export default function OnboardingPage() {
  const { i18n } = useTranslation();

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const steps = [
    {
      label: isArabic ? 'الموقع' : 'Location',
      content: <OnboardingLocationStep />,
    },
    {
      label: isArabic ? 'التفضيلات' : 'Preferences',
      content: null,
    },
    {
      label: isArabic ? 'جاهز' : 'Ready',
      content: null,
    },
  ];

  return <OnboardingStepper steps={steps} />;
}
