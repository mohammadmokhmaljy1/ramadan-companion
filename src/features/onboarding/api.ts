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

export interface PrayerTimes {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface AladhanResponse<T> {
  code: number;
  status: string;
  data: T;
}

interface AladhanDailyData {
  timings: PrayerTimes;
  date: {
    hijri: {
      year: string;
      month: {
        number: number;
      };
    };
  };
}

interface AladhanHijriConversion {
  gregorian: {
    date: string;
  };
}

interface AladhanCalendarDay {
  timings: PrayerTimes;
  date: {
    gregorian: {
      date: string;
    };
    hijri: {
      day: string;
      month: {
        number: number;
      };
    };
  };
}

export interface RamadanPrayerData {
  prayers: PrayerTimes;
  ramadanStart: string;
}

const ALADHAN_BASE_URL = 'https://api.aladhan.com/v1';

// Project calculation method IDs -> AlAdhan calculation method IDs.
const ALADHAN_METHOD_IDS: Record<number, number> = {
  1: 3,
  2: 2,
  3: 5,
  4: 4,
  5: 1,
  7: 7,
  8: 8,
  9: 9,
  10: 10,
  11: 11,
  12: 12,
  13: 13,
  14: 14,
  15: 15,
  16: 16,
};

function getAladhanMethodId(projectMethodId: number) {
  const methodId = ALADHAN_METHOD_IDS[projectMethodId];

  if (!methodId) {
    throw new Error('Unsupported calculation method');
  }

  return methodId;
}

async function fetchAladhan<T>(path: string): Promise<T> {
  const response = await fetch(`${ALADHAN_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`AlAdhan request failed: ${response.status}`);
  }

  const result = (await response.json()) as AladhanResponse<T>;

  if (result.code !== 200) {
    throw new Error(result.status || 'AlAdhan request failed');
  }

  return result.data;
}

function formatDate(date: Date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
}

export async function getPrayerTimes(params: {
  city: string;
  country: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}) {
  const query = new URLSearchParams({
    city: params.city.trim(),
    country: params.country,
    method: String(getAladhanMethodId(params.calculationMethod)),
    adjustment: String(params.hijriAdjustment),
  });

  const date = formatDate(new Date());

  const data = await fetchAladhan<AladhanDailyData>(`/timingsByCity/${date}?${query.toString()}`);

  return data.timings;
}

export async function getRamadanStartDate(params: {
  city: string;
  country: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}) {
  const methodId = getAladhanMethodId(params.calculationMethod);

  const query = new URLSearchParams({
    city: params.city.trim(),
    country: params.country,
    method: String(methodId),
    adjustment: String(params.hijriAdjustment),
  });

  const today = formatDate(new Date());

  const currentData = await fetchAladhan<AladhanDailyData>(
    `/timingsByCity/${today}?${query.toString()}`,
  );

  const currentHijriYear = Number(currentData.date.hijri.year);
  const currentHijriMonth = currentData.date.hijri.month.number;

  const targetHijriYear = currentHijriMonth >= 9 ? currentHijriYear + 1 : currentHijriYear;

  const conversion = await fetchAladhan<AladhanHijriConversion>(
    `/hToG/1-9-${targetHijriYear}?adjustment=${params.hijriAdjustment}`,
  );

  const [day, month, year] = conversion.gregorian.date.split('-').map(Number);

  const calendarQuery = new URLSearchParams({
    city: params.city.trim(),
    country: params.country,
    method: String(methodId),
    adjustment: String(params.hijriAdjustment),
  });

  const calendar = await fetchAladhan<AladhanCalendarDay[]>(
    `/calendarByCity/${year}/${month}?${calendarQuery.toString()}`,
  );

  const ramadanStart = calendar.find(
    (item) => item.date.hijri.month.number === 9 && item.date.hijri.day === '1',
  );

  if (ramadanStart) {
    return ramadanStart.date.gregorian.date;
  }

  return `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`;
}

export async function getOnboardingPreview(params: {
  city: string;
  country: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
}): Promise<RamadanPrayerData> {
  const [prayers, ramadanStart] = await Promise.all([
    getPrayerTimes(params),
    getRamadanStartDate(params),
  ]);

  return {
    prayers,
    ramadanStart,
  };
}

export function getCalculationMethods() {
  return apiGet<CalculationMethod[]>('/lookups/calculation-methods');
}

export function saveOnboardingSettings(payload: OnboardingSettingsPayload) {
  return apiPut<OnboardingSettings, OnboardingSettingsPayload>('/me/settings', payload);
}
