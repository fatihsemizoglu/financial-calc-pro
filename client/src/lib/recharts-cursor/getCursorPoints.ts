/**
 * Stub for recharts' missing getCursorPoints export (recharts@2.15.4).
 */
import { polarToCartesian } from 'recharts/es6/util/PolarUtils';
import { getRadialCursorPoints } from './getRadialCursorPoints';

export function getCursorPoints(
  layout: string,
  activeCoordinate: {
    x?: number;
    y?: number;
    cx?: number;
    cy?: number;
    innerRadius?: number;
    outerRadius?: number;
    angle?: number;
    radius?: number;
    startAngle?: number;
    endAngle?: number;
  },
  offset: { top?: number; left?: number; width?: number; height?: number },
): [{ x: number; y: number }, { x: number; y: number }] | ReturnType<typeof getRadialCursorPoints> {
  let x1: number | undefined;
  let y1: number | undefined;
  let x2: number | undefined;
  let y2: number | undefined;

  if (layout === 'horizontal') {
    x1 = activeCoordinate.x;
    x2 = x1;
    y1 = offset.top ?? 0;
    y2 = (offset.top ?? 0) + (offset.height ?? 0);
  } else if (layout === 'vertical') {
    y1 = activeCoordinate.y;
    y2 = y1;
    x1 = offset.left ?? 0;
    x2 = (offset.left ?? 0) + (offset.width ?? 0);
  } else if (activeCoordinate.cx != null && activeCoordinate.cy != null) {
    if (layout === 'centric') {
      const { cx, cy, innerRadius = 0, outerRadius = 0, angle = 0 } = activeCoordinate;
      const innerPoint = polarToCartesian(cx, cy, innerRadius, angle);
      const outerPoint = polarToCartesian(cx, cy, outerRadius, angle);
      x1 = innerPoint.x;
      y1 = innerPoint.y;
      x2 = outerPoint.x;
      y2 = outerPoint.y;
    } else {
      return getRadialCursorPoints(activeCoordinate);
    }
  }

  return [
    { x: x1 ?? 0, y: y1 ?? 0 },
    { x: x2 ?? 0, y: y2 ?? 0 },
  ];
}
