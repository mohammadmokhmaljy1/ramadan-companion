import { createBrowserRouter } from 'react-router';

import AppLayout from '@/app/layouts/AppLayout';
import AdminLayout from '@/app/layouts/AdminLayout';

import RequireAdmin from '@/features/auth/guards/RequireAdmin';
import RequireUser from '@/features/auth/guards/RequireUser';
import RequireGuest from '@/features/auth/guards/RequireGuest';

export const router = createBrowserRouter([
  // Guest Routes
  {
    element: <RequireGuest />,
    children: [
      {
        path: '/login',
        lazy: async () => ({
          Component: (await import('@/app/pages/auth/LoginPage')).default,
        }),
      },
      {
        path: '/register',
        lazy: async () => ({
          Component: (await import('@/app/pages/auth/RegisterPage')).default,
        }),
      },
    ],
  },

  // {
  //   element: <RequireUser />,
  //   children: [
  //     {
  //       element: <AuthLayout />,
  //       children: [
  //         {
  //           path: '/onboarding',
  //           lazy: async () => ({
  //             Component: (await import('@/app/pages/auth/OnboardingPage')).default,
  //           }),
  //         },
  //       ],
  //     },
  //   ],
  // },

  // Onboarding Route
  {
    element: <RequireUser />,
    children: [
      {
        path: '/onboarding',
        lazy: async () => ({
          Component: (await import('@/app/pages/auth/OnboardingPage')).default,
        }),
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
            lazy: async () => ({
              Component: (await import('@/app/pages/main/HomePage')).default,
            }),
          },
          {
            path: 'prayer-times',
            lazy: async () => ({
              Component: (await import('@/app/pages/main/PrayerTimesPage')).default,
            }),
          },
          {
            path: 'quran',
            lazy: async () => ({
              Component: (await import('@/app/pages/main/QuranPage')).default,
            }),
          },
          {
            path: 'worship',
            lazy: async () => ({
              Component: (await import('@/app/pages/main/WorshipPage')).default,
            }),
          },
          {
            path: 'goals',
            lazy: async () => ({
              Component: (await import('@/app/pages/main/GoalsPage')).default,
            }),
          },
          {
            path: 'reports',
            lazy: async () => ({
              Component: (await import('@/app/pages/main/ReportsPage')).default,
            }),
          },
          {
            path: 'settings',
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
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminDashboardPage')).default,
            }),
          },
          {
            path: 'seasons',
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminSeasonsPage')).default,
            }),
          },
          {
            path: 'duas',
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminDuasPage')).default,
            }),
          },
          {
            path: 'users',
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminUsersPage')).default,
            }),
          },
          {
            path: 'users/:id',
            lazy: async () => ({
              Component: (await import('@/app/pages/admin/AdminUserDetailsPage')).default,
            }),
          },
          {
            path: 'reminders',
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
    lazy: async () => ({
      Component: (await import('@/app/Playground')).Playground,
    }),
  },

  // Not Found Route
  {
    path: '*',
    lazy: async () => ({
      Component: (await import('@/app/pages/NotFoundPage')).default,
    }),
  },
]);
