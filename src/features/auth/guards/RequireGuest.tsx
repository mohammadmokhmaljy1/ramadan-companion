import { Navigate, Outlet } from 'react-router';

import AuthSplashScreen from '@/features/auth/components/AuthSplashScreen';
import { useAuth } from '@/features/auth/context/useAuth';

export default function RequireGuest() {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return <AuthSplashScreen />;
  }

  if (status === 'authenticated' && user) {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin" replace />;
    }

    return <Navigate to={user.onboardingCompleted ? '/' : '/onboarding'} replace />;
  }

  return <Outlet />;
}
