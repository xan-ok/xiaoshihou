import type { DailyPoint } from "@/lib/analytics/queries";

type AnalyticsChartProps = {
  series: DailyPoint[];
  pageViewsLabel: string;
  visitorsLabel: string;
  ariaLabel: string;
};

/** 轻量内联 SVG：柱形为页面浏览，折线为独立访客；不引入图表库。 */
export function AnalyticsChart({
  series,
  pageViewsLabel,
  visitorsLabel,
  ariaLabel,
}: AnalyticsChartProps) {
  const width = 760;
  const height = 230;
  const padX = 38;
  const padY = 26;
  const plotWidth = width - padX * 2;
  const plotHeight = height - padY * 2;
  const maxValue = Math.max(
    1,
    ...series.map((point) => point.pageViews),
    ...series.map((point) => point.visitors),
  );
  const slot = plotWidth / Math.max(series.length, 1);
  const barWidth = Math.max(3, Math.min(28, slot * 0.46));
  const centerX = (index: number) => padX + slot * index + slot / 2;
  const valueY = (value: number) =>
    padY + plotHeight - (value / maxValue) * plotHeight;

  const visitorPoints = series
    .map((point, index) => `${centerX(index)},${valueY(point.visitors)}`)
    .join(" ");

  const labelIndexes = new Set(
    [0, Math.floor((series.length - 1) / 2), series.length - 1].filter(
      (index) => index >= 0,
    ),
  );

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-4 font-mono text-[10px] font-bold tracking-[0.08em] text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-3 border-2 border-ink bg-brick" />
          {pageViewsLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-navy" />
          {visitorsLabel}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={ariaLabel}
        data-testid="analytics-chart"
        className="h-auto w-full"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padY + plotHeight - plotHeight * ratio;
          return (
            <g key={ratio}>
              <line
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="currentColor"
                strokeWidth="1"
                className="text-ink/15"
              />
              <text
                x={padX - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-ink-muted font-mono text-[9px]"
              >
                {Math.round(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        {series.map((point, index) => {
          const y = valueY(point.pageViews);
          const barHeight = Math.max(
            point.pageViews > 0 ? 2 : 0,
            padY + plotHeight - y,
          );
          return (
            <rect
              key={point.day}
              x={centerX(index) - barWidth / 2}
              y={padY + plotHeight - barHeight}
              width={barWidth}
              height={barHeight}
              className="fill-brick"
              stroke="currentColor"
              strokeWidth="1"
            >
              <title>
                {point.day}: {point.pageViews}
              </title>
            </rect>
          );
        })}

        <polyline
          points={visitorPoints}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-navy"
        />
        {series.map((point, index) => (
          <circle
            key={`dot-${point.day}`}
            cx={centerX(index)}
            cy={valueY(point.visitors)}
            r="3"
            className="fill-paper stroke-navy"
            strokeWidth="2"
          >
            <title>
              {point.day}: {point.visitors}
            </title>
          </circle>
        ))}

        {series.map((point, index) =>
          labelIndexes.has(index) ? (
            <text
              key={`label-${point.day}`}
              x={centerX(index)}
              y={height - 6}
              textAnchor={
                index === 0
                  ? "start"
                  : index === series.length - 1
                    ? "end"
                    : "middle"
              }
              className="fill-ink-muted font-mono text-[9px]"
            >
              {point.day.slice(5)}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
