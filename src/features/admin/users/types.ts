export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  city: string;
  country: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUsersParams {
  search?: string;
  sort?: string;
  page: number;
  limit: number;
}

export interface AdminUserDetails extends AdminUser {
  preferredLanguage: 'ar' | 'en';
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
  onboardingCompleted: boolean;
  stats: {
    pagesRead: number;
    fastingDays: number;
    goals: number;
  };
}
