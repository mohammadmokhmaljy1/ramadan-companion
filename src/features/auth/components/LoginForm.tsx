import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Loader2, Mail, LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { loginSchema, type LoginFormValues } from '@/features/auth/schemas';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { useAuth } from '@/features/auth/context/useAuth';
import { ApiError } from '@/shared/api/api-error';

import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/shared/ui/form';

type LoginErrorKey = 'invalidCredentials' | 'loginRateLimit' | 'generic';

type LoginFormProps = {
  initialEmail?: string;
  hideEmail?: boolean;
};

export function LoginForm({ initialEmail, hideEmail = false }: LoginFormProps) {
  const { t } = useTranslation();
  const { establishSession, user, status } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();
  const isOnline = useOnlineStatus();

  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<LoginErrorKey | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema()),
    defaultValues: {
      email: initialEmail ?? '',
      password: '',
    },
  });

  useEffect(() => {
    if (status !== 'authenticated' || !user) return;

    if (user.role === 'ADMIN') {
      navigate('/admin', { replace: true });
      return;
    }

    if (!user.onboardingCompleted) {
      navigate('/onboarding', { replace: true });
      return;
    }

    const redirect = searchParams.get('redirect');

    const safeRedirect =
      redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/';

    navigate(safeRedirect, { replace: true });
  }, [status, user, searchParams, navigate]);

  function onSubmit(values: LoginFormValues) {
    setLoginError(null);

    loginMutation.mutate(values, {
      onSuccess: (response) => {
        establishSession(response);
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.status === 401 && error.code === 'INVALID_CREDENTIALS') {
            setLoginError('invalidCredentials');
            return;
          }

          if (error.status === 429) {
            setLoginError('loginRateLimit');
            return;
          }
        }

        setLoginError('generic');
      },
    });
  }

  const inputClassName =
    'h-12 rounded-xl border-[#21463c] bg-[#0c2520] px-4 ps-11 text-sm text-[#f4efe1] placeholder:text-[#6f8c81] transition-colors focus-visible:border-[#6cc4a1] focus-visible:ring-1 focus-visible:ring-[#6cc4a1]/20';

  const labelClassName = 'block text-right text-[13px] font-medium text-[#afc3ba]';

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        {loginError && (
          <p role="alert" className="text-destructive text-center text-sm">
            {t(`errors.${loginError}`)}
          </p>
        )}

        {!hideEmail && (
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={labelClassName}>{t('auth.email')}</FormLabel>

                <FormControl>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-[#6f8c81]" />

                    <Input
                      type="email"
                      placeholder={t('auth.email')}
                      autoComplete="email"
                      className={inputClassName}
                      {...field}
                    />
                  </div>
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <FormLabel className={labelClassName}>{t('auth.password')}</FormLabel>

              <FormControl>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-[#6f8c81]" />

                  <Input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`${inputClassName} pe-11`}
                    {...field}
                  />

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute end-1 top-1/2 size-9 -translate-y-1/2 text-[#afc3ba] hover:bg-[#173b33] hover:text-[#f4efe1]"
                    aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-[#2a8c69] text-sm font-bold text-white transition-colors hover:bg-[#3fa580] disabled:opacity-60"
          disabled={loginMutation.isPending || !isOnline}
        >
          {loginMutation.isPending && <Loader2 className="size-5 animate-spin" />}
          {t('auth.login')}
        </Button>
      </form>
    </Form>
  );
}
