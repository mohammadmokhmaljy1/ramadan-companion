export interface QuranPlan {
  id: number;
  seasonId: number;
  khatmas: number;
  totalPages: number;
  dailyWird: number;
  pagesRead: number;
  remainingPages: number;
  createdAt: string;
}

export interface ReadingLog {
  id: number;
  planId: number;
  date: string;
  pagesRead: number;
  createdAt: string;
}

export interface CreateQuranPlanPayload {
  khatmas: number;
}
