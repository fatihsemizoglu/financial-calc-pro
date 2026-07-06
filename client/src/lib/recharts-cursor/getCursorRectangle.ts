/**
 * Stub for recharts' missing getCursorRectangle export (recharts@2.15.4).
 */
export function getCursorRectangle(
  layout: string,
  activeCoordinate: { x?: number; y?: number },
  offset: { left?: number; top?: number; width?: number; height?: number },
  tooltipAxisBandSize: number,
): {
  stroke: string;
  fill: string;
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const halfSize = tooltipAxisBandSize / 2;

  return {
    stroke: 'none',
    fill: '#ccc',
    x: layout === 'horizontal' ? (activeCoordinate.x ?? 0) - halfSize : (offset.left ?? 0) + 0.5,
    y: layout === 'horizontal' ? (offset.top ?? 0) + 0.5 : (activeCoordinate.y ?? 0) - halfSize,
    width: layout === 'horizontal' ? tooltipAxisBandSize : (offset.width ?? 0) - 1,
    height: layout === 'horizontal' ? (offset.height ?? 0) - 1 : tooltipAxisBandSize,
  };
}
