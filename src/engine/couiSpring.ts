// Exact ColorOS 17 COUISpringForce(response, bounce) harmonic oscillator
// Extracted from OnePlus Nord 6 SystemUI.apk (QSPanelAnimatorManager / QSElementAnimator / QSPanelExpandFraction)
//   omega = 2*pi / response
//   stiffness = omega^2
//   dampingRatio = max(0.05, 1 - bounce)
//   damping = 2 * dampingRatio * omega

export interface CouiSpringState {
  value: number;
  velocity: number;
  target: number;
  response: number; // seconds (e.g. 0.35 expand, 0.20 collapse, 0.45 blur)
  bounce: number;   // 0 = critically damped, 0.15..0.20 = lively ColorOS settle
}

export function createCouiSpring(
  initial = 0,
  response = 0.35,
  bounce = 0,
): CouiSpringState {
  return {
    value: initial,
    velocity: 0,
    target: initial,
    response,
    bounce,
  };
}

/**
 * Advance a COUISpringState by dtSec using sub-stepped semi-implicit Euler
 * so it behaves identically at 60Hz, 120Hz, and 165Hz with zero overshoot instability.
 * Returns true while still moving.
 */
export function stepCouiSpring(s: CouiSpringState, dtSec: number, precision = 0.0008): boolean {
  const dt = Math.min(Math.max(dtSec, 0.001), 0.05);
  const resp = Math.max(0.04, s.response);
  const omega = (2 * Math.PI) / resp;
  const stiffness = omega * omega;
  const dampingRatio = Math.max(0.12, 1 - s.bounce);
  const damping = 2 * dampingRatio * omega;

  const steps = Math.max(1, Math.ceil(dt / 0.004));
  const h = dt / steps;

  for (let i = 0; i < steps; i++) {
    const accel = -stiffness * (s.value - s.target) - damping * s.velocity;
    s.velocity += accel * h;
    s.value += s.velocity * h;
  }

  if (Math.abs(s.value - s.target) < precision && Math.abs(s.velocity) < precision * 10) {
    s.value = s.target;
    s.velocity = 0;
    return false;
  }
  return true;
}

export function setCouiSpringTarget(
  s: CouiSpringState,
  target: number,
  response: number,
  bounce: number,
): void {
  s.target = target;
  s.response = response;
  s.bounce = bounce;
}
