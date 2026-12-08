export interface PrayerTimings {
  imsak: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export type PrayerTimeName = keyof PrayerTimings;

export interface PrayerTimes {
  date: string;
  hijriDate: {
    day: number;
    month: number;
    monthName: string;
    year: number;
  };
  timezone: string;
  timings: PrayerTimings;
}

export interface PrayerTimesSettings {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
  timezone: string;
  updatedAt?: string;
}
