export interface Season {
  id: number;
  hijriYear: number;
  startDate: string;
  daysCount: 29 | 30;
}

export interface SeasonPayload {
  hijriYear: number;
  startDate: string;
  daysCount: 29 | 30;
}
