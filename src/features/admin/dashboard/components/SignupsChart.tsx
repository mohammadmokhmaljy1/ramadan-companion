import { useTranslation } from 'react-i18next';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/shared/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

type SignupData = {
  date: string;
  count: number;
};

type SignupsChartProps = {
  data: SignupData[];
};

export function SignupsChart({ data }: SignupsChartProps) {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language.startsWith('ar');

  const chartConfig = {
    signups: {
      label: t('admin.signups'),
      color: 'var(--color-gold-500)',
    },
  } satisfies ChartConfig;

  const dateFormatter = new Intl.DateTimeFormat(isArabic ? 'ar' : 'en', {
    day: 'numeric',
    month: 'short',
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('admin.signups')}</CardTitle>
      </CardHeader>

      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
          <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: 8 }}>
            <defs>
              <linearGradient id="signupsGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-signups)" stopOpacity={0.35} />
                <stop offset="95%" stopColor="var(--color-signups)" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="var(--border-subtle)"
              strokeOpacity={0.65}
            />

            <XAxis
              dataKey="date"
              reversed={isArabic}
              tickFormatter={(value: string) => dateFormatter.format(new Date(value))}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={20}
              fontSize={12}
              stroke="var(--text-muted)"
            />

            <YAxis
              orientation={isArabic ? 'right' : 'left'}
              allowDecimals={false}
              width={32}
              tickLine={false}
              axisLine={false}
              fontSize={12}
              stroke="var(--text-muted)"
            />

            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => dateFormatter.format(new Date(String(value)))}
                />
              }
            />

            <Area
              type="monotone"
              dataKey="count"
              name="signups"
              stroke="var(--color-signups)"
              strokeWidth={2}
              fill="url(#signupsGradient)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
