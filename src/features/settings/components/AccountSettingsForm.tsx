import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/context/useAuth';
import { useUpdateAccount } from '@/features/settings/hooks/useUpdateAccount';
import { accountSchema, type AccountFormValues } from '@/features/settings/schemas';

export default function AccountSettingsForm() {
  const { user } = useAuth();
  const { i18n, t } = useTranslation();
  const updateAccount = useUpdateAccount();

  const form = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      preferredLanguage: user?.preferredLanguage ?? 'ar',
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (!user) return;

    reset({
      fullName: user.fullName,
      preferredLanguage: user.preferredLanguage,
    });
  }, [user, reset]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const updatedUser = await updateAccount.mutateAsync(values);

      if (updatedUser.preferredLanguage !== i18n.resolvedLanguage) {
        await i18n.changeLanguage(updatedUser.preferredLanguage);
      }
    } catch {
      // Mutation errors are handled by the form state or global API handling.
    }
  });

  const isArabic = i18n.resolvedLanguage?.startsWith('ar') ?? true;

  return (
    <form onSubmit={onSubmit} className="space-y-4" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="space-y-2">
        <label htmlFor="fullName" className="block text-xs font-medium text-[#9eb5ab]">
          {t('settings.fullName')}
        </label>

        <input
          id="fullName"
          {...form.register('fullName')}
          className="h-11 w-full rounded-xl border border-[#1d3f36] bg-[#0b1f1a] px-3.5 text-sm text-[#f4efe1] transition-colors outline-none focus:border-[#2e8b67]"
        />

        {form.formState.errors.fullName && (
          <p role="alert" className="text-xs text-red-400">
            {isArabic ? 'يرجى إدخال اسم صحيح.' : 'Please enter a valid name.'}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="preferredLanguage" className="block text-xs font-medium text-[#9eb5ab]">
          {t('settings.language')}
        </label>

        <select
          id="preferredLanguage"
          {...form.register('preferredLanguage')}
          className="h-11 w-full rounded-xl border border-[#1d3f36] bg-[#0b1f1a] px-3.5 text-sm text-[#f4efe1] transition-colors outline-none focus:border-[#2e8b67]"
        >
          <option value="ar">{t('common.arabic')}</option>
          <option value="en">{t('common.english')}</option>
        </select>
      </div>

      {updateAccount.isError && (
        <p role="alert" className="text-xs text-red-400">
          {t('settings.accountError')}
        </p>
      )}

      {updateAccount.isSuccess && (
        <p role="status" className="text-xs text-[#6CC4A1]">
          {t('settings.accountSaved')}
        </p>
      )}

      {updateAccount.isSuccess && (
        <p role="status" className="text-xs text-[#6CC4A1]">
          {isArabic ? 'تم حفظ بيانات الحساب.' : 'Account details saved.'}
        </p>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={updateAccount.isPending || !form.formState.isDirty}
          className="h-10 rounded-xl bg-[#2f8f6b] px-5 text-sm font-medium text-[#f4efe1] transition-colors hover:bg-[#37a179] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateAccount.isPending ? t('common.loading') : t('common.save')}
        </button>
      </div>
    </form>
  );
}
