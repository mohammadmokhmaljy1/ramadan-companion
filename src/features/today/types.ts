export interface Today {
  gregorianDate: string;
  hijriDate: {
    day: number;
    month: number;
    monthName: string;
    year: number;
  };
  isRamadan: boolean;
  ramadanDay: number | null;
  daysUntilRamadan: number | null;
  season: Season | null;
  dua: {
    ramadanDay: number;
    text: string;
    source: string | null;
  } | null;
  nextPrayer: {
    name: PrayerName;
    time: string;
    at: string;
  } | null;
  summary: {
    quranPagesToday: number;
    wirdToday: number;
    worshipDone: number;
    worshipTotal: number;
    goalsDone: number;
    goalsTotal: number;
  };
}

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface Season {
  id: number;
  hijriYear: number;
  startDate: string;
  daysCount: 29 | 30;
}
