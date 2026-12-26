import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/button';

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry: () => void;
  requestPath?: string;
  statusCode?: number;
  onViewSavedData?: () => void;
};

export function ErrorState({
  title,
  description,
  onRetry,
  requestPath,
  statusCode,
  onViewSavedData,
}: ErrorStateProps) {
  const { t } = useTranslation();

  const hasRequestDetails = Boolean(requestPath || statusCode);

  return (
    <div className="bg-card border-border mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-6 rounded-xl border p-8 text-center sm:p-10">
      <div className="bg-destructive/10 text-destructive flex size-16 items-center justify-center rounded-full">
        <AlertTriangle className="size-8" />
      </div>

      <div className="max-w-lg space-y-3">
        <h2 className="text-foreground text-xl font-semibold">
          {title ?? t('errors.serverErrorTitle')}
        </h2>

        <p className="text-muted-foreground text-sm leading-7">
          {description ?? t('errors.serverErrorDescription')}
        </p>
      </div>

      {hasRequestDetails && (
        <div className="bg-muted/50 text-muted-foreground w-full max-w-lg rounded-lg px-4 py-3 text-sm">
          <p className="mb-1 font-medium">{t('errors.requestDetails')}</p>

          <p dir="ltr" className="font-mono text-xs break-all">
            {requestPath}
            {requestPath && statusCode ? ' · ' : ''}
            {statusCode}
          </p>
        </div>
      )}

      <div className="flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
        <Button onClick={onRetry} className="flex-1">
          {t('errors.retry')}
        </Button>

        {onViewSavedData && (
          <Button type="button" variant="outline" onClick={onViewSavedData} className="flex-1">
            {t('errors.viewSavedData')}
          </Button>
        )}
      </div>
    </div>
  );
}
