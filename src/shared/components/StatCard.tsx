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
      className={
        mobileStacked
          ? `rounded-xl border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[var(--card-shadow)] ${className ?? ''}`
          : undefined
      }
    >
      <CardContent className={mobileStacked ? 'p-4 sm:p-5' : undefined}>
        <div
          className={
            mobileStacked
              ? 'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'
              : 'flex items-center gap-3'
          }
        >
          <div
            className={
              mobileStacked
                ? (iconContainerClassName ??
                  'flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--primary-950)] text-[var(--primary-500)]')
                : 'bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-lg'
            }
          >
            <Icon className="size-5" />
          </div>

          <div className={mobileStacked ? 'w-full min-w-0 flex-1' : 'min-w-0 flex-1'}>
            <p
              className={
                mobileStacked
                  ? 'text-xs leading-snug font-medium break-words text-[var(--text-secondary)] sm:text-sm'
                  : 'text-muted-foreground text-sm'
              }
            >
              {label}
            </p>

            <p
              className={
                mobileStacked
                  ? 'mt-2.5 text-xl leading-none font-bold text-[var(--text-primary)] tabular-nums sm:text-2xl'
                  : 'text-foreground mt-1 text-xl font-bold'
              }
            >
              {value}
            </p>

            {description && <p className="mt-3 text-xs text-[var(--text-muted)]">{description}</p>}
          </div>
        </div>

        {progress !== undefined && (
          <Progress
            value={progress}
            className={
              mobileStacked
                ? 'mt-3.5 h-1.5 bg-[var(--primary-950)] [&>div]:bg-[var(--primary-600)]'
                : 'mt-2'
            }
          />
        )}
      </CardContent>
    </Card>
  );
}
