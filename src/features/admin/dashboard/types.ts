import type { Season } from '@/features/today/types';

export interface AdminDashboard {
  usersTotal: number;
  newUsersThisWeek: number;
  activeUsersToday: number;
  currentSeason: Season | null;
  duasFilled: number;
  duasTotal: number;
  signupsByDay: {
    date: string;
    count: number;
  }[];
}
