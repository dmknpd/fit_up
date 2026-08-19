'use client';

import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { StatisticContent_BodyMetricDataFragment } from '@/lib/graphql/__generated__/graphql';

const chartConfig = {
  weightKg: {
    label: 'Weight (kg)',
    color: 'hsl(var(--chart-1))',
  },
};

type ChartDataPoint = {
  date: string;
  weightKg: number;
};

interface WeightChartProps {
  data: StatisticContent_BodyMetricDataFragment[];
}

export function WeightChart({ data }: WeightChartProps) {
  const chartData = useMemo<ChartDataPoint[]>(() => {
    return [...data]
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      )
      .map((m) => ({
        date: format(parseISO(m.createdAt), 'dd.MM.yy'),
        weightKg: m.weightKg,
      }));
  }, [data]);

  const minWeight = Math.min(...chartData.map((d) => d.weightKg));
  const maxWeight = Math.max(...chartData.map((d) => d.weightKg));
  const padding = Math.max((maxWeight - minWeight) * 0.2, 2);

  return (
    <ChartContainer config={chartConfig}>
      <AreaChart
        data={chartData}
        margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={4}
          domain={[minWeight - padding, maxWeight + padding]}
          tickFormatter={(v: number) => `${v}`}
        />
        <ChartTooltip
          cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1 }}
          content={
            <ChartTooltipContent indicator="line" className="bg-mint-50" />
          }
        />
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="hsl(var(--chart-1))"
              stopOpacity={0.25}
            />
            <stop
              offset="100%"
              stopColor="hsl(var(--chart-1))"
              stopOpacity={0.02}
            />
          </linearGradient>
        </defs>
        <Area
          dataKey="weightKg"
          type="monotone"
          fill="url(#weightGradient)"
          stroke="hsl(var(--chart-1))"
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}
