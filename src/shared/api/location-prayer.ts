import { apiGet, apiPut } from '@/shared/api/api-helpers';
import { ApiError } from '@/shared/api/api-error';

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

export async function getLocationPrayerSettings(): Promise<LocationPrayerSettings | null> {
  try {
    return await apiGet<LocationPrayerSettings>('/me/settings');
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export function saveLocationPrayerSettings(payload: LocationPrayerSettingsPayload) {
  return apiPut<LocationPrayerSettings, LocationPrayerSettingsPayload>('/me/settings', payload);
}
