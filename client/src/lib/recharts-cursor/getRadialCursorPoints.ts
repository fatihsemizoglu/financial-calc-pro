/**
 * Stub for recharts' missing getRadialCursorPoints export (recharts@2.15.4).
 */
import { polarToCartesian } from 'recharts/es6/util/PolarUtils';

export function getRadialCursorPoints(activeCoordinate: {
  cx?: number;
  cy?: number;
  radius?: number;
  startAngle?: number;
  endAngle?: number;
}): {
  points: [{ x: number; y: number }, { x: number; y: number }];
  cx?: number;
  cy?: number;
  radius?: number;
  startAngle?: number;
  endAngle?: number;
} {
  const { cx = 0, cy = 0, radius = 0, startAngle = 0, endAngle = 0 } = activeCoordinate;
  const startPoint = polarToCartesian(cx, cy, radius, startAngle);
  const endPoint = polarToCartesian(cx, cy, radius, endAngle);

  return {
    points: [startPoint, endPoint],
    cx,
    cy,
    radius,
    startAngle,
    endAngle,
  };
}
