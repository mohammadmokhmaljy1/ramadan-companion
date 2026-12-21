import { apiGet, apiPut } from '@/shared/api/api-helpers';

export interface CalculationMethod {
  id: number;
  name: string;
}

export interface LocationPrayerSettingsPayload {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}

export interface LocationPrayerSettings extends LocationPrayerSettingsPayload {
  timezone: string;
  updatedAt: string;
}

export function getCalculationMethods() {
  return apiGet<CalculationMethod[]>('/lookups/calculation-methods');
}

export function getLocationPrayerSettings() {
  return apiGet<LocationPrayerSettings>('/me/settings');
}

export function saveLocationPrayerSettings(payload: LocationPrayerSettingsPayload) {
  return apiPut<LocationPrayerSettings, LocationPrayerSettingsPayload>('/me/settings', payload);
}
