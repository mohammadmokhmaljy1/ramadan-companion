import * as React from 'react';
import { DayPicker } from 'react-day-picker';

import { cn } from 'cn';

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      classNames={{
        months: 'flex flex-col gap-4',
        month: 'space-y-4',
        month_caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-semibold text-foreground',
        nav: 'flex items-center gap-1',
        button_previous:
          'absolute right-1 inline-flex size-8 items-center justify-center rounded-md border border-border bg-transparent text-foreground opacity-70 hover:bg-accent hover:opacity-100',
        button_next:
          'absolute left-1 inline-flex size-8 items-center justify-center rounded-md border border-border bg-transparent text-foreground opacity-70 hover:bg-accent hover:opacity-100',
        month_grid: 'w-full border-collapse space-y-1',
        weekdays: 'flex',
        weekday: 'flex-1 rounded-md text-[0.8rem] font-normal text-muted-foreground',
        weeks: 'mt-2 flex flex-col gap-2',
        week: 'flex w-full',
        day: 'relative flex-1 p-0 text-center text-sm',
        day_button:
          'inline-flex size-9 items-center justify-center rounded-md p-0 font-normal text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        today: 'font-bold text-gold-500',
        selected:
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
        outside: 'text-muted-foreground opacity-40',
        disabled: 'text-muted-foreground opacity-30',
        hidden: 'invisible',
        ...classNames,
      }}
      {...props}
    />
  );
}

export { Calendar };
