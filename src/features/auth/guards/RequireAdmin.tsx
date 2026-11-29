import { Navigate, Outlet, useLocation } from 'react-router';

import AuthSplashScreen from '@/features/auth/components/AuthSplashScreen';
import { useAuth } from '@/features/auth/context/useAuth';

export default function RequireAdmin() {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <AuthSplashScreen />;
  }

  if (status === 'guest' || !user) {
    const redirect = `${location.pathname}${location.search}`;

    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to={user.onboardingCompleted ? '/' : '/onboarding'} replace />;
  }

  return <Outlet />;
}
