import { useTranslation } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { toast } from 'sonner';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Component, useEffect, useState, type ErrorInfo, type PropsWithChildren } from 'react';
import { AuthProvider } from '@/features/auth/context/AuthProvider';

import { queryClient } from '@/shared/api/query-client';
import { ErrorState } from '@/shared/components/ErrorState';
import { Toaster } from '@/shared/ui/sonner';
import { AnimatePresence } from 'motion/react';
import { useAuth } from '@/features/auth/context/useAuth';
import SplashScreen from '@/shared/components/SplashScreen';

class AppErrorBoundary extends Component<PropsWithChildren, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorState onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

function AuthAwareApp({ children }: PropsWithChildren) {
  const { status } = useAuth();
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setMinimumTimeElapsed(true);
    }, 600);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  const showSplash = status === 'loading' || !minimumTimeElapsed;

  return (
    <>
      {children}

      <AnimatePresence>{showSplash && <SplashScreen key="app-splash" />}</AnimatePresence>
    </>
  );
}

function PwaUpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    if (!needRefresh) return;

    toast('A new version is available — Refresh', {
      id: 'pwa-update',
      duration: Infinity,
      action: {
        label: 'Refresh',
        onClick: () => {
          void updateServiceWorker(true);
        },
      },
    });
  }, [needRefresh, updateServiceWorker]);

  return null;
}

export function AppProvider({ children }: PropsWithChildren) {
  const { i18n } = useTranslation();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');

    const updateScreenSize = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateScreenSize();
    mediaQuery.addEventListener('change', updateScreenSize);

    return () => {
      mediaQuery.removeEventListener('change', updateScreenSize);
    };
  }, []);

  const direction = i18n.dir();
  const position = isMobile ? 'top-center' : direction === 'rtl' ? 'bottom-left' : 'bottom-right';

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppErrorBoundary>
          <AuthAwareApp>{children}</AuthAwareApp>
        </AppErrorBoundary>
      </AuthProvider>

      {!import.meta.env.DEV && <PwaUpdatePrompt />}

      <Toaster dir={direction} position={position} />

      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
