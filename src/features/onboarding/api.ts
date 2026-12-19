import {
  getCalculationMethods,
  saveLocationPrayerSettings,
  type CalculationMethod,
  type LocationPrayerSettings,
  type LocationPrayerSettingsPayload,
} from '@/shared/api/location-prayer';

export type { CalculationMethod };

export type OnboardingSettingsPayload = LocationPrayerSettingsPayload;
export type OnboardingSettings = LocationPrayerSettings;

export { getCalculationMethods };

export function saveOnboardingSettings(payload: OnboardingSettingsPayload) {
  return saveLocationPrayerSettings(payload);
}
