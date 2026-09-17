import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import { SectionCard } from '@/components/molecules/SectionCard';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { ROUTES } from '@/lib/routes';
import type { WeeklyActivityPoint } from '../utils/stats';

const chartConfig = {
  workouts: {
    label: 'Workouts',
    color: 'var(--chart-1)',
  },
};

interface WeeklyActivityChartProps {
  data: WeeklyActivityPoint[];
}

export function WeeklyActivityChart({ data }: WeeklyActivityChartProps) {
  const total = data.reduce((sum, point) => sum + point.workouts, 0);

  return (
    <SectionCard
      title="This week"
      description={`${total} ${total === 1 ? 'workout' : 'workouts'} in total`}
      link={{ href: ROUTES.WORKOUT_HISTORIES, label: 'History' }}
      className="h-full"
    >
      <ChartContainer config={chartConfig}>
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tickMargin={4}
            width={24}
          />
          <ChartTooltip
            cursor={{ fill: 'var(--muted)' }}
            content={
              <ChartTooltipContent
                className="bg-card"
                labelFormatter={(label, payload) => {
                  const point = payload?.[0]?.payload as
                    WeeklyActivityPoint | undefined;

                  return point ? `${point.date} (${label})` : label;
                }}
              />
            }
          />
          <Bar dataKey="workouts" fill="var(--color-workouts)" radius={4} />
        </BarChart>
      </ChartContainer>
    </SectionCard>
  );
}
