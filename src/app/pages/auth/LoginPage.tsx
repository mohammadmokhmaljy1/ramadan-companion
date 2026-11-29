import { useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';

import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const sessionExpired = searchParams.get('reason') === 'expired';

  return (
    <main
      dir="rtl"
      className="grid min-h-screen w-full max-w-none grid-cols-1 overflow-x-hidden bg-[#081d17] md:grid-cols-2"
    >
      {/* Login Panel */}
      <section className="flex min-h-screen items-center justify-center p-4">
        <div className="mx-auto w-full max-w-[496px]">
          {/* Logo */}
          <div className="mb-5 flex items-center gap-3">
            <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden="true">
              <path
                transform="translate(40 0) scale(-1 1)"
                d="M23.5 2.5C13.2 2.5 4.8 10.9 4.8 21.2c0 10.3 8.4 18.7 18.7 18.7 6.3 0 11.9-3.1 15.3-8.1-2 1-4.3 1.5-6.8 1.5-9.7 0-17.6-7.9-17.6-17.6 0-5.2 2.3-9.8 5.9-12.9 1-.2 2.1-.3 3.2-.3Z"
                fill="#e2be69"
              />
            </svg>

            <div>
              <h2 className="text-lg leading-6 font-bold text-[#f0d58c]">رفيق رمضان</h2>
              <p className="text-[10px] tracking-wide text-[#6f8c81]">Ramadan Companion</p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h1 className="text-[30px] leading-tight font-bold text-[#f4efe1] sm:text-[32px]">
              {t('auth.welcome')}
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#afc3ba]">{t('auth.loginSubtitle')}</p>
          </div>

          {/* Session Expired Notice */}
          {sessionExpired && (
            <p
              role="status"
              className="mb-5 rounded-xl border border-[#d6b45e]/30 bg-[#d6b45e]/10 px-4 py-3 text-center text-sm leading-6 text-[#e2be69]"
            >
              {t('auth.sessionExpired')}
            </p>
          )}

          <LoginForm />
        </div>
      </section>

      {/* Ramadan Illustration */}
      <section className="relative hidden min-h-screen items-center justify-center overflow-hidden bg-[#0b3025] md:flex">
        <img
          src="/images/register-ramadan-panel.png"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
      </section>
    </main>
  );
}
