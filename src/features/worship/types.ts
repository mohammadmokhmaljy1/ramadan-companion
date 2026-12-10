export interface WorshipLog {
  ramadanDay: number;
  fasted: boolean;
  fastMissReasonId: number | null;
  congregationCount: number;
  tarawihRakats: number;
  qiyamRakats: number;
  nawafilRakats: number;
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
  sadaqah: boolean;
  updatedAt: string | null;
}

export interface WorshipDaySummary {
  ramadanDay: number;
  fasted: boolean;
  completion: number;
}

export type SaveWorshipDayPayload = Omit<WorshipLog, 'updatedAt'>;
