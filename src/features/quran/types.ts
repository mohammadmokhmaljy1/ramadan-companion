export interface QuranPlan {
  id: number;
  targetKhatmas: number;
  completedKhatmas: number;
  lastPage: number;
  totalPagesRead: number;
  totalPagesTarget: number;
  remainingPages: number;
  wirdToday: number;
  progressPercent: number;
}

export interface UpdateQuranPlanPayload {
  targetKhatmas: number;
}

export interface ReadingLog {
  id: number;
  planId: number;
  date: string;
  pagesRead: number;
  createdAt: string;
}

export interface QuranReadingLog {
  id: number;
  ramadanDay: number;
  fromPage: number;
  toPage: number;
  pagesCount: number;
  createdAt: string;
}

export interface CreateReadingLogPayload {
  fromPage: number;
  toPage: number;
}

export interface ReadingLogResponse {
  log: {
    id: number;
    ramadanDay: number;
    fromPage: number;
    toPage: number;
    pagesCount: number;
    createdAt: string;
  };
  plan: QuranPlan;
}

export interface CreateQuranPlanPayload {
  khatmas: number;
}

export interface CreateReadingLogPayload {
  fromPage: number;
  toPage: number;
}

export interface ReadingLogResponse {
  log: {
    id: number;
    ramadanDay: number;
    fromPage: number;
    toPage: number;
    pagesCount: number;
    createdAt: string;
  };
  plan: QuranPlan;
}
