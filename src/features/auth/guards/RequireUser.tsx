import { Navigate, Outlet, useLocation } from 'react-router';

import AuthSplashScreen from '@/features/auth/components/AuthSplashScreen';
import { useAuth } from '@/features/auth/context/useAuth';

export default function RequireUser() {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <AuthSplashScreen />;
  }

  if (status === 'guest' || !user) {
    if (location.pathname === '/login' && location.search.includes('reason=expired')) {
      return <Outlet />;
    }

    const redirect = `${location.pathname}${location.search}`;

    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (user.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  const isOnboardingPage = location.pathname === '/onboarding';

  if (!user.onboardingCompleted && !isOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }

  if (user.onboardingCompleted && isOnboardingPage) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
