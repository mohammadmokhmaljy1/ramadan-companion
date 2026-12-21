export interface AdminReminderType {
  id: number;
  code: string;
  nameAr: string;
  nameEn: string;
  defaultMinutesBefore: number;
  isActive: boolean;
}

export interface CreateAdminReminderTypePayload {
  code: string;
  nameAr: string;
  nameEn: string;
  defaultMinutesBefore: number;
}

export interface UpdateAdminReminderTypePayload {
  nameAr?: string;
  nameEn?: string;
  defaultMinutesBefore?: number;
  isActive?: boolean;
}
