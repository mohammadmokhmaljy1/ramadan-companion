import { useEffect, useState, type PropsWithChildren } from 'react';

import { AuthContext, type AuthStatus } from '@/features/auth/context/auth-context';
import { authApi } from '@/features/auth/api';
import type { AuthResponse, User } from '@/features/auth/types';
import { clearAccessToken, setAccessToken } from '@/shared/api/token';
import { queryClient } from '@/shared/api/query-client';
import { restoreSession } from '@/shared/api/client';
import { router } from '@/app/router';
import { unsubscribeFromPush } from '@/features/notifications/push';

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [expiredEmail, setExpiredEmail] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      const restored = await restoreSession();

      if (!restored) {
        if (isMounted) {
          setUser(null);
          setStatus('guest');
        }

        return;
      }
      if (!isMounted) {
        return;
      }

      try {
        const currentUser = await authApi.me();

        if (isMounted) {
          setUser(currentUser);
          setStatus('authenticated');
        }
      } catch {
        clearAccessToken();

        if (isMounted) {
          setUser(null);
          setStatus('guest');
        }
      }
    }

    void initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    function handleSessionExpired() {
      const previousEmail = user?.email ?? null;

      setSessionExpired(true);
      setExpiredEmail(previousEmail);

      clearAccessToken();
      setUser(null);
      setStatus('guest');
      queryClient.clear();

      const currentLocation = router.state.location;
      const redirect = `${currentLocation.pathname}${currentLocation.search}${currentLocation.hash}`;

      void router.navigate(`/login?reason=expired&redirect=${encodeURIComponent(redirect)}`, {
        replace: true,
      });
    }

    window.addEventListener('auth:session-expired', handleSessionExpired);

    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, [user]);

  function clearSessionExpired() {
    setSessionExpired(false);
    setExpiredEmail(null);
  }

  async function login(email: string, password: string) {
    const response = await authApi.login({ email, password });

    setAccessToken(response.accessToken);
    setUser(response.user);
    setStatus('authenticated');
  }

  function establishSession(response: AuthResponse) {
    setAccessToken(response.accessToken);
    setUser(response.user);
    setStatus('authenticated');
    clearSessionExpired();
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  async function logout() {
    try {
      await unsubscribeFromPush();
    } catch {
      // Continue logout even if push unsubscription fails.
    }

    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      setUser(null);
      setStatus('guest');
      queryClient.clear();

      await router.navigate('/login');
    }
  }

  function completeOnboarding() {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, onboardingCompleted: true } : currentUser,
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        sessionExpired,
        expiredEmail,
        clearSessionExpired,
        login,
        logout,
        establishSession,
        updateUser,
        completeOnboarding,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
