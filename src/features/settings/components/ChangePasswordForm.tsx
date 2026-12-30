import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import { useChangePassword } from '@/features/settings/hooks/useChangePassword';
import { passwordSchema, type PasswordFormValues } from '@/features/settings/schemas';

import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';

export default function ChangePasswordForm() {
  const { i18n, t } = useTranslation();
  const changePassword = useChangePassword();
  const isOnline = useOnlineStatus();

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;
  const [isPasswordChanged, setIsPasswordChanged] = useState(false);

  const onSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('currentPassword');

    setIsPasswordChanged(false);

    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      setIsPasswordChanged(true);

      form.reset();
    } catch (error) {
      const apiError = error as { code?: string };

      if (apiError.code === 'WRONG_PASSWORD') {
        form.setError('currentPassword', {
          type: 'server',
          message: isArabic ? 'كلمة المرور الحالية غير صحيحة.' : 'Current password is incorrect.',
        });
      }
    }
  });

  const fields: {
    name: 'currentPassword' | 'newPassword' | 'confirmPassword';
    label: string;
  }[] = [
    {
      name: 'currentPassword',
      label: t('settings.currentPassword'),
    },
    {
      name: 'newPassword',
      label: t('settings.newPassword'),
    },
    {
      name: 'confirmPassword',
      label: t('settings.confirmPassword'),
    },
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-3.5" dir={isArabic ? 'rtl' : 'ltr'}>
      {fields.map((field) => (
        <div key={field.name} className="space-y-1.5">
          <label htmlFor={field.name} className="block text-xs font-medium text-[#9eb5ab]">
            {field.label}
          </label>

          <input
            id={field.name}
            type="password"
            autoComplete={field.name === 'currentPassword' ? 'current-password' : 'new-password'}
            {...form.register(field.name)}
            className="h-11 w-full rounded-xl border border-[#1d3f36] bg-[#0b1f1a] px-3.5 text-sm text-[#f4efe1] transition-colors outline-none focus:border-[#2e8b67]"
          />

          {form.formState.errors[field.name] && (
            <p role="alert" className="text-xs text-red-400">
              {form.formState.errors[field.name]?.message === 'passwordMismatch'
                ? t('settings.passwordMismatch')
                : form.formState.errors[field.name]?.message === 'WRONG_PASSWORD'
                  ? t('settings.wrongPassword')
                  : form.formState.errors[field.name]?.message}
            </p>
          )}
        </div>
      ))}

      {changePassword.isError && !form.formState.errors.currentPassword && (
        <p role="alert" className="text-xs text-red-400">
          {t('settings.passwordError')}
        </p>
      )}

      {isPasswordChanged && (
        <p role="status" className="text-xs text-[#6CC4A1]">
          {t('settings.passwordChanged')}
        </p>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={changePassword.isPending || !isOnline}
          className="h-10 rounded-xl border border-[#245244] bg-[#13332b] px-4 text-sm font-medium text-[#e6efe9] transition-colors hover:bg-[#194238] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {changePassword.isPending ? t('common.loading') : t('settings.savePassword')}
        </button>
      </div>
    </form>
  );
}
