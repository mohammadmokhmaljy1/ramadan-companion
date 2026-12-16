import type { LucideIcon } from 'lucide-react';

import { Card, CardContent } from '@/shared/ui/card';
import { Progress } from '@/shared/ui/progress';

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string | number;
  progress?: number;
  iconContainerClassName?: string;
  className?: string;
  description?: string;
  mobileStacked?: boolean;
};

export function StatCard({
  icon: Icon,
  label,
  value,
  progress,
  iconContainerClassName,
  className,
  description,
  mobileStacked,
}: StatCardProps) {
  return (
    <Card
      className={`rounded-xl border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--card-shadow)] ${className ?? ''}`}
    >
      <CardContent className="p-4 sm:p-5">
        <div
          className={
            mobileStacked
              ? 'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'
              : 'flex items-start justify-between gap-2.5'
          }
        >
          <div
            className={
              iconContainerClassName ??
              'flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-950)] text-[var(--primary-500)]'
            }
          >
            <Icon className="size-5" />
          </div>
          <div className="w-full min-w-0 flex-1">
            <p className="text-xs leading-snug font-medium break-words text-[var(--text-secondary)] sm:text-sm">
              {label}
            </p>
            <p className="mt-2.5 text-xl leading-none font-bold text-[var(--text-primary)] tabular-nums sm:text-2xl">
              {value}
            </p>
            {description && <p className="mt-3 text-xs text-[var(--text-muted)]">{description}</p>}
          </div>
        </div>

        {progress !== undefined && (
          <Progress
            value={progress}
            className="mt-3.5 h-1.5 bg-[var(--primary-950)] [&>div]:bg-[var(--primary-600)]"
          />
        )}
      </CardContent>
    </Card>
  );
}
