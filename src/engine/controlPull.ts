// ColorOS 17 Control Center pull distance mapping (verified on OnePlus Nord 6 95fps recording):
// - 0..255 virtual px -> 0..1.0 full panel reveal (all rows open cleanly by ~28% screen height)
// - >255 virtual px   -> 1.0..2.2 elastic QsElementsChain over-stretch!
export function controlPull(distance: number, scale = 1): number {
  const vdy = distance / Math.max(0.1, scale);
  if (vdy <= 0) return 0;
  const FULL_OPEN_PX = 255;
  if (vdy <= FULL_OPEN_PX) {
    return vdy / FULL_OPEN_PX;
  }
  const over = vdy - FULL_OPEN_PX;
  return 1 + Math.min(1.2, over / 360);
}
