import type { WheelSlice } from './wheel-slices';

const VIEW_SIZE = 200;
const CENTER = VIEW_SIZE / 2;
const RADIUS = CENTER - 4;
const LABEL_RADIUS = RADIUS * 0.68;
const LABEL_INLINE_MIN_SWEEP = 12;

interface WheelBoardProps {
  slices: WheelSlice[];
  rotationDeg: number;
  spinDurationMs: number;
  tickets: number;
}

export function WheelBoard({
  slices,
  rotationDeg,
  spinDurationMs,
  tickets,
}: WheelBoardProps) {
  return (
    <div className="relative aspect-square w-full max-w-2/3">
      <svg
        viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
        className="size-full"
        aria-hidden
      >
        <g
          style={{
            transform: `rotate(${rotationDeg}deg)`,
            transformOrigin: `${CENTER}px ${CENTER}px`,
            transition: `transform ${spinDurationMs}ms cubic-bezier(0.15, 0.85, 0.35, 1)`,
          }}
        >
          {slices.length === 1 ? (
            <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={slices[0].fill} />
          ) : (
            slices.map((slice) => (
              <path
                key={slice.id}
                d={slicePath(slice.startAngle, slice.sweep)}
                fill={slice.fill}
                stroke="var(--card)"
                strokeWidth={0.6}
              />
            ))
          )}

          {slices.map((slice) => (
            <SliceLabel
              key={slice.id}
              amount={slice.amount}
              centerAngle={slice.centerAngle}
              label={slice.label}
              sweep={slice.sweep}
            />
          ))}

          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={2.5}
          />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="flex size-[25%] flex-col items-center justify-center rounded-full border-4 border-primary bg-card">
          <span className="text-lg sm:text-2xl leading-none font-bold tabular-nums">
            {tickets}
          </span>
          <span className="text-sm sm:text-lg tracking-wide text-muted-foreground uppercase">
            tickets
          </span>
        </div>
      </div>

      <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-2 drop-shadow-md">
        <svg width="26" height="32" viewBox="0 0 26 32">
          <path
            d="M13 32 3 10a10 10 0 1 1 20 0Z"
            fill="var(--primary)"
            stroke="var(--card)"
            strokeWidth="2"
          />
        </svg>
      </div>
    </div>
  );
}

function SliceLabel({
  amount,
  centerAngle,
  label,
  sweep,
}: Pick<WheelSlice, 'amount' | 'centerAngle' | 'label' | 'sweep'>) {
  const [x, y] = polar(centerAngle, LABEL_RADIUS);
  const text = `${amount}`;
  const stacked = sweep < LABEL_INLINE_MIN_SWEEP;

  return (
    <text
      x={x}
      y={y}
      transform={`rotate(${centerAngle} ${x} ${y})`}
      textAnchor="middle"
      dominantBaseline="central"
      fill={label}
      className="text-[9px] font-bold"
    >
      {stacked
        ? [...text].map((char, index) => (
            <tspan
              key={index}
              x={x}
              dy={index === 0 ? `${-(text.length - 1) / 2}em` : '1em'}
            >
              {char}
            </tspan>
          ))
        : text}
    </text>
  );
}

/** Angles are measured clockwise from the top, where the pointer sits */
const polar = (angle: number, radius: number) => {
  const radians = (angle * Math.PI) / 180;

  return [
    CENTER + radius * Math.sin(radians),
    CENTER - radius * Math.cos(radians),
  ] as const;
};

const slicePath = (startAngle: number, sweep: number) => {
  const [startX, startY] = polar(startAngle, RADIUS);
  const [endX, endY] = polar(startAngle + sweep, RADIUS);
  const largeArc = sweep > 180 ? 1 : 0;

  return `M ${CENTER} ${CENTER} L ${startX} ${startY} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${endX} ${endY} Z`;
};
