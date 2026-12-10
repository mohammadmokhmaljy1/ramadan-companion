export type GoalType = 'DAILY' | 'CUMULATIVE';

export interface Goal {
  id: number;
  title: string;
  description: string | null;
  type: GoalType;
  unit: string;
  targetValue: number;
  reminderTime: string | null;
  isArchived: boolean;
  todayValue: number;
  totalValue: number;
  progressPercent: number;
  createdAt: string;
}

export interface CreateGoalPayload {
  title: string;
  description?: string | null;
  type: GoalType;
  unit: string;
  targetValue: number;
  reminderTime?: string | null;
}

export type UpdateGoalPayload = Partial<CreateGoalPayload>;
