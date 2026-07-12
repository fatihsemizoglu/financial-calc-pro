declare module 'recharts/es6/util/PolarUtils' {
  export function polarToCartesian(
    cx: number,
    cy: number,
    radius: number,
    angle: number,
  ): { x: number; y: number };
}
