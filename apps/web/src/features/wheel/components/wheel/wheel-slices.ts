import type { WheelSegmentTable_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';

export const SPIN_DURATION_MS = 8000;
const SPIN_DEG_PER_MS = 0.3;

// Share of the segment width kept away from its borders when landing
const EDGE_MARGIN = 0.1;

const SLICE_COLORS = [
  { fill: 'var(--mint-300)', label: 'var(--mint-900)' },
  { fill: 'var(--mint-500)', label: 'var(--mint-900)' },
  { fill: 'var(--mint-700)', label: 'var(--mint-50)' },
  { fill: 'var(--mint-800)', label: 'var(--mint-50)' },
];

// Spreads the slices evenly across the palette, lightest first
const getSliceColor = (index: number, total: number) => {
  const position = total > 1 ? index / (total - 1) : 0;
  const colorIndex = Math.round(position * (SLICE_COLORS.length - 1));

  return SLICE_COLORS[colorIndex];
};

export interface WheelSlice {
  id: string;
  amount: number;
  startAngle: number;
  sweep: number;
  centerAngle: number;
  fill: string;
  label: string;
}

// Angles are measured clockwise from the top, where the pointer sits
export const buildWheelSlices = (
  segments: WheelSegmentTable_WheelSegmentFragment[],
): WheelSlice[] => {
  const weights = segments.map(({ weight }) => Math.max(weight, 0));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

  if (totalWeight < 1) return [];

  let angle = 0;

  return segments.map((segment, index) => {
    const sweep = (weights[index] / totalWeight) * 360;
    const startAngle = angle;
    angle += sweep;

    return {
      id: segment.id,
      amount: segment.amount,
      startAngle,
      sweep,
      centerAngle: startAngle + sweep / 2,
      ...getSliceColor(index, segments.length),
    };
  });
};

// Rotation that lands the segment under the pointer.
export const getRotationDegToSegment = (
  slices: WheelSlice[],
  segmentId: string,
  currentRotationDeg: number,
): number | null => {
  const slice = slices.find(({ id }) => id === segmentId);

  if (!slice) return null;

  const landingAngle =
    slice.startAngle +
    slice.sweep * (EDGE_MARGIN + Math.random() * (1 - EDGE_MARGIN * 2));

  const normalized = ((currentRotationDeg % 360) + 360) % 360;
  const targetAngle = (360 - landingAngle) % 360;
  const delta = (targetAngle - normalized + 360) % 360;

  const budget = SPIN_DURATION_MS * SPIN_DEG_PER_MS;
  const turns = Math.max(0, Math.floor((budget - delta) / 360));

  return currentRotationDeg + turns * 360 + delta;
};
