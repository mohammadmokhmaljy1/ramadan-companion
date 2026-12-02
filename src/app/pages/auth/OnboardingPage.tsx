import { useTranslation } from 'react-i18next';

import OnboardingLocationStep from '@/features/onboarding/components/OnboardingLocationStep';
import OnboardingRemindersStep from '@/features/onboarding/components/OnboardingRemindersStep';
import OnboardingStepper from '@/features/onboarding/components/OnboardingStepper';
import OnboardingSummaryStep from '@/features/onboarding/components/OnboardingSummaryStep';

export default function OnboardingPage() {
  const { i18n } = useTranslation();
  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  const steps = [
    {
      label: isArabic ? 'الموقع والمواقيت' : 'Location & Prayer Times',
      content: <OnboardingLocationStep />,
    },
    {
      label: isArabic ? 'التذكيرات' : 'Reminders',
      content: <OnboardingRemindersStep />,
    },
    {
      label: isArabic ? 'جاهز' : 'Ready',
      content: <OnboardingSummaryStep />,
    },
  ];

  return <OnboardingStepper steps={steps} />;
}
