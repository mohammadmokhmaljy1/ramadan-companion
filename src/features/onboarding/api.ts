import { apiGet, apiPut } from '@/shared/api/api-helpers';

export interface CalculationMethod {
  id: number;
  name: string;
}

export interface OnboardingSettingsPayload {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}

export interface OnboardingSettings extends OnboardingSettingsPayload {
  timezone: string;
  updatedAt: string;
}

export function getCalculationMethods() {
  return apiGet<CalculationMethod[]>('/lookups/calculation-methods');
}

export function saveOnboardingSettings(payload: OnboardingSettingsPayload) {
  return apiPut<OnboardingSettings, OnboardingSettingsPayload>('/me/settings', payload);
}
