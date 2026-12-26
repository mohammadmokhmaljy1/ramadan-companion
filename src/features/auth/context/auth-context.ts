import { createContext } from 'react';

import type { AuthResponse, User } from '@/features/auth/types';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  sessionExpired: boolean;
  expiredEmail: string | null;
  clearSessionExpired: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  establishSession: (response: AuthResponse) => void;
  updateUser: (user: User) => void;
  completeOnboarding: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
