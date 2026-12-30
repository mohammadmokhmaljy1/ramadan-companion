import { createBrowserRouter } from 'react-router';

import AuthLayout from '@/app/layouts/AuthLayout';
import AppLayout from '@/app/layouts/AppLayout';
import AdminLayout from '@/app/layouts/AdminLayout';

import RequireAdmin from '@/features/auth/guards/RequireAdmin';
import RequireUser from '@/features/auth/guards/RequireUser';
import RequireGuest from '@/features/auth/guards/RequireGuest';
import { RouteErrorState } from '@/shared/components/RouteErrorState';

export const router = createBrowserRouter([
  // Guest Routes
  {
    element: <RequireGuest />,
    children: [
      {
        path: '/login',
        errorElement: <RouteErrorState />,
        lazy: async () => ({
          Component: (await import('@/app/pages/auth/LoginPage')).default,
        }),
      },
      {
        path: '/register',
        errorElement: <RouteErrorState />,
        lazy: async () => ({
          Component: (await import('@/app/pages/auth/RegisterPage')).default,
        }),
      },
    ],
  },

  // Onboarding Route
  {
    element: <RequireUser />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: '/onboarding',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/auth/OnboardingPage')).default,
            }),
          },
        ],
      },
    ],
  },

  // Main Application Routes
  {
    element: <RequireUser />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          {
            index: true,
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/HomePage')).default,
            }),
          },
          {
            path: 'prayer-times',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/PrayerTimesPage')).default,
            }),
          },
          {
            path: 'quran',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/QuranPage')).default,
            }),
          },
          {
            path: 'worship',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/WorshipPage')).default,
            }),
          },
          {
            path: 'goals',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/GoalsPage')).default,
            }),
          },
          {
            path: 'reports',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/ReportsPage')).default,
            }),
          },
          {
            path: 'settings',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/main/SettingsPage')).default,
            }),
          },
        ],
      },
    ],
  },

  // Admin Routes
  {
    element: <RequireAdmin />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminDashboardPage')).default,
            }),
          },
          {
            path: 'seasons',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminSeasonsPage')).default,
            }),
          },
          {
            path: 'duas',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminDuasPage')).default,
            }),
          },
          {
            path: 'users',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminUsersPage')).default,
            }),
          },
          {
            path: 'users/:id',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminUserDetailsPage')).default,
            }),
          },
          {
            path: 'reminders',
            errorElement: <RouteErrorState />,
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminRemindersPage')).default,
            }),
          },
        ],
      },
    ],
  },

  // Design Playground
  {
    path: '/playground',
    errorElement: <RouteErrorState />,
    lazy: async () => ({
      Component: (await import('@/app/Playground')).Playground,
    }),
  },

  // Not Found Route
  {
    path: '*',
    errorElement: <RouteErrorState />,
    lazy: async () => ({
      Component: (await import('@/app/pages/NotFoundPage')).default,
    }),
  },
]);
