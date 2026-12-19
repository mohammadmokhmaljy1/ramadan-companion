export type ReportRange = 'daily' | 'weekly' | 'monthly';

export interface Report {
  range: ReportRange;
  fromDay: number;
  toDay: number;

  fasting: {
    fastedDays: number;
    missedDays: number;
    makeUpDays: number;
  };

  quran: {
    pagesRead: number;
    khatmasCompleted: number;
    onTrackPercent: number;
  };

  prayers: {
    congregationTotal: number;
    tarawihRakats: number;
    qiyamRakats: number;
    nawafilRakats: number;
  };

  adhkar: {
    morningDays: number;
    eveningDays: number;
    sadaqahDays: number;
  };

  goals: {
    completionPercent: number;
    best: {
      title: string;
      percent: number;
    } | null;
  };

  series: {
    ramadanDay: number;
    quranPages: number;
    worshipCompletion: number;
    goalsCompletion: number;
  }[];

  previousSeason: {
    pagesRead: number;
    fastedDays: number;
  } | null;
}
