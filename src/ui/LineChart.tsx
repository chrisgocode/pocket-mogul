import { useId } from 'react';

import Svg, { Polygon, Polyline, Defs, LinearGradient, Stop, Path } from 'react-native-svg';

import { colors, trendColors, type Trend } from './tokens';

export type LinePoint = { readonly x: number; readonly y: number };
export type LineTrend = Trend;

const VIEW_SIZE = 100;
const VIEW_PADDING = 4;
const VIEW_HEIGHT = VIEW_SIZE + VIEW_PADDING + VIEW_PADDING;
const CHART_HEIGHT = 160;
const STROKE_WIDTH = 2;

function drawable(points: readonly LinePoint[]): readonly LinePoint[] {
  const [only] = points;
  return points.length === 1 && only !== undefined
    ? [
        { ...only, x: 0 },
        { ...only, x: 1 },
      ]
    : points;
}

type ChartProps = {
  points: readonly LinePoint[];
  trend: LineTrend;
  summary: string;
};
function plot(points: readonly LinePoint[]) {
  return drawable(points)
    .map((point) => `${point.x * VIEW_SIZE},${(1 - point.y) * VIEW_SIZE}`)
    .join(' ');
}
export function LineChart({ points, trend, summary }: ChartProps) {
  const fill = useId();
  const color = trendColors[trend];
  const coordinates = plot(points);
  return (
    <Svg
      width="100%"
      height={CHART_HEIGHT}
      viewBox={`0 ${-VIEW_PADDING} ${VIEW_SIZE} ${VIEW_HEIGHT}`}
      preserveAspectRatio="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel={summary}
    >
      <Defs>
        <LinearGradient id={fill} x1="0" y1="0" x2="0" y2="100%">
          <Stop offset="0" stopColor={color} stopOpacity={0.32} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d="M0 0H100 M0 50H100 M0 100H100"
        stroke={colors.border}
        strokeDasharray="2 2"
        vectorEffect="non-scaling-stroke"
      />
      <Polygon points={`0,100 ${coordinates} 100,100`} fill={`url(#${fill})`} />
      <Polyline
        points={coordinates}
        fill="none"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </Svg>
  );
}
