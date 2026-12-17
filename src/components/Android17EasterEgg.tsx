import React, { useEffect, useRef, useState } from 'react';
import { clamp } from '../engine/spring';

interface Planet {
  name: string;
  orbitR: number;
  angle: number;
  speed: number;
  radius: number;
  mass: number;
  color: string;
  atmoColor: string;
  discovered: boolean;
  landed: boolean;
  flagAngle: number;
}

interface Telemetry {
  status: string;
  vel: number;
  alt: number;
  targetName: string;
  landedCount: number;
  totalBodies: number;
}

// 1:1 Authentic Android 17 Easter Egg (extracted official Android 17 Mission Patch SVG + real Landroid Spacecraft Gravity Simulator!)
export const Android17EasterEgg: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [stage, setStage] = useState<'platlogo' | 'landroid'>('platlogo');
  const [autopilot, setAutopilot] = useState(false);
  const [warpFlash, setWarpFlash] = useState(false);
  const [telemetry, setTelemetry] = useState<Telemetry>({
    status: 'ADRIFT',
    vel: 0,
    alt: 0,
    targetName: 'CINNAMON-17',
    landedCount: 0,
    totalBodies: 5,
  });

  // Refs for PlatLogo 120Hz starfield + hold-to-ignite rocket launch
  const platCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const patchRef = useRef<HTMLDivElement | null>(null);
  const ringProgRef = useRef<SVGCircleElement | null>(null);
  const holdingRef = useRef(false);
  const chargeRef = useRef(0);

  // Refs for Landroid 60/120Hz gravity physics game
  const gameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const autopilotRef = useRef(autopilot);
  autopilotRef.current = autopilot;
  const resetTriggerRef = useRef<(() => void) | null>(null);

  // Close Easter Egg cleanly on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  // ==================== STAGE 1: OFFICIAL ANDROID 17 PLATLOGO (matches live_a17_platlogo.png!) ====================
  useEffect(() => {
    if (stage !== 'platlogo') return;
    const canvas = platCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const W = 424;
    const H = 924;
    const cx = W / 2;
    const cy = H / 2;

    // White diamond stars matching live_a17_platlogo.png (ring of 16 diamond stars around logo + drifting cosmic diamonds!)
    const stars = Array.from({ length: 64 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: 0.35 + Math.random() * 1.65,
      size: 1.8 + Math.random() * 3.4,
      twinkle: Math.random() * Math.PI * 2,
    }));

    const ringCount = 18;
    let ringRot = 0;
    let rafId = 0;
    let lastT = performance.now();
    let launched = false;

    const drawDiamond = (x: number, y: number, r: number, alpha: number, streak = 0) => {
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.fillStyle = '#ffffff';
      if (streak > 1.5) {
        const dx = x - cx;
        const dy = y - cy;
        const len = Math.max(1, Math.hypot(dx, dy));
        const ux = dx / len;
        const uy = dy / len;
        ctx.strokeStyle = `rgba(255, 255, 255, ${clamp(alpha, 0, 1)})`;
        ctx.lineWidth = Math.max(1.5, r * 0.75);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - ux * streak, y - uy * streak);
        ctx.lineTo(x + ux * r, y + uy * r);
        ctx.stroke();
      } else {
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-r / 2, -r / 2, r, r);
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      // Engine ignition charge ramps smoothly over 1.75s when holding!
      if (holdingRef.current && !launched) {
        chargeRef.current = Math.min(1, chargeRef.current + dt / 1.75);
      } else if (!launched) {
        chargeRef.current = Math.max(0, chargeRef.current - dt * 1.8);
      }

      const c = chargeRef.current;
      const warpSpeed = 1 + c * c * 28;
      ringRot += dt * (0.22 + c * 3.4);

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      // Background drifting / warp-streaking diamond stars
      for (const s of stars) {
        const dx = s.x - cx;
        const dy = s.y - cy;
        if (c > 0.02) {
          const dist = Math.max(12, Math.hypot(dx, dy));
          const push = (14 + dist * 0.55) * warpSpeed * s.z * dt * 0.14;
          s.x += (dx / dist) * push;
          s.y += (dy / dist) * push;
        } else {
          s.y += s.z * 9 * dt;
        }
        if (s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) {
          if (c > 0.05) {
            const a = Math.random() * Math.PI * 2;
            const r = 40 + Math.random() * 110;
            s.x = cx + Math.cos(a) * r;
            s.y = cy + Math.sin(a) * r;
          } else {
            s.x = Math.random() * W;
            s.y = -8;
          }
        }
        s.twinkle += dt * 2.2;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s.twinkle));
        drawDiamond(s.x, s.y, s.size * (1 + c * 0.35), alpha, c * c * 34 * s.z);
      }

      // Signature Android 17 circular diamond constellation around the patch (exact live_a17_platlogo.png!)
      const ringR = 138 + c * 26;
      for (let i = 0; i < ringCount; i++) {
        const a = ringRot + (i / ringCount) * Math.PI * 2;
        const rx = cx + Math.cos(a) * ringR;
        const ry = cy + Math.sin(a) * ringR;
        const pulse = 0.55 + 0.45 * Math.sin(now * 0.004 + i * 0.7);
        drawDiamond(rx, ry, 5.2 + pulse * 2.2, 0.55 + pulse * 0.45, c * c * 18);
      }

      // Apply live haptic-like vibration jitter + scale swell to the Android 17 Mission Patch!
      if (patchRef.current) {
        const jitter = c > 0.02 ? (c * c) * 7.5 : 0;
        const jx = (Math.random() - 0.5) * 2 * jitter;
        const jy = (Math.random() - 0.5) * 2 * jitter;
        const sc = 1 + c * 0.14;
        patchRef.current.style.transform = `translate3d(${jx.toFixed(2)}px, ${jy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }
      if (ringProgRef.current) {
        const circ = 2 * Math.PI * 114;
        ringProgRef.current.style.strokeDashoffset = String(circ * (1 - c));
        ringProgRef.current.style.opacity = c > 0.01 ? '1' : '0';
      }

      if (c >= 1 && !launched) {
        launched = true;
        holdingRef.current = false;
        setWarpFlash(true);
        window.setTimeout(() => {
          setStage('landroid');
          window.setTimeout(() => setWarpFlash(false), 320);
        }, 220);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage]);

  // ==================== STAGE 2: ANDROID 17 LANDROID SPACECRAFT SIMULATOR (live_egg_landroid.png!) ====================
  useEffect(() => {
    if (stage !== 'landroid') return;
    const canvas = gameCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const W = 424;
    const H = 924;
    const G = 42000;
    const STAR_MASS = 2800;
    const STAR_R = 54;

    // Exact official Android 17 ic_spacecraft.xml vector path!
    const shipPath = new Path2D(
      'M11.853 0 C11.853 -4.418 8.374 -8 4.083 -8 L-5.5 -8 C-6.328 -8 -7 -7.328 -7 -6.5 C-7 -5.672 -6.328 -5 -5.5 -5 L-2.917 -5 C-1.26 -5 0.083 -3.657 0.083 -2 L0.083 2 C0.083 3.657 -1.26 5 -2.917 5 L-5.5 5 C-6.328 5 -7 5.672 -7 6.5 C-7 7.328 -6.328 8 -5.5 8 L4.083 8 C8.374 8 11.853 4.418 11.853 0 Z'
    );

    const createPlanets = (): Planet[] => [
      { name: 'CINNAMON-17', orbitR: 255, angle: 0.55, speed: 0.14, radius: 22, mass: 360, color: '#e08de9', atmoColor: 'rgba(224,141,233,0.22)', discovered: true, landed: false, flagAngle: 0 },
      { name: 'BAKLAVA-16', orbitR: 410, angle: 2.35, speed: 0.095, radius: 28, mass: 520, color: '#61dd82', atmoColor: 'rgba(97,221,130,0.20)', discovered: false, landed: false, flagAngle: 0 },
      { name: 'VANILLA-15', orbitR: 585, angle: 4.10, speed: 0.068, radius: 34, mass: 680, color: '#6ec4ff', atmoColor: 'rgba(110,196,255,0.22)', discovered: false, landed: false, flagAngle: 0 },
      { name: 'UPSIDE-14', orbitR: 770, angle: 1.25, speed: 0.052, radius: 26, mass: 450, color: '#ff9b6a', atmoColor: 'rgba(255,155,106,0.20)', discovered: false, landed: false, flagAngle: 0 },
      { name: 'TIRAMISU-13', orbitR: 960, angle: 5.45, speed: 0.038, radius: 38, mass: 780, color: '#ffd86b', atmoColor: 'rgba(255,216,107,0.18)', discovered: false, landed: false, flagAngle: 0 },
    ];

    let planets = createPlanets();
    const bgStars = Array.from({ length: 140 }, () => ({
      x: (Math.random() - 0.5) * 2600,
      y: (Math.random() - 0.5) * 2600,
      r: 0.8 + Math.random() * 1.4,
      a: 0.25 + Math.random() * 0.55,
    }));

    const ship = {
      x: 190,
      y: -155,
      vx: 72,
      vy: 42,
      angle: -0.4,
      thrust: 0,
      landedOn: null as Planet | null,
      landOffsetAngle: 0,
      trail: [] as { x: number; y: number }[],
    };

    const pointer = { active: false, sx: 0, sy: 0, cx: 0, cy: 0 };

    const resetWorld = () => {
      planets = createPlanets();
      ship.x = 190;
      ship.y = -155;
      ship.vx = 72;
      ship.vy = 42;
      ship.angle = -0.4;
      ship.thrust = 0;
      ship.landedOn = null;
      ship.trail = [];
    };
    resetTriggerRef.current = resetWorld;

    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * W,
        y: ((e.clientY - r.top) / r.height) * H,
      };
    };

    const onDown = (e: PointerEvent) => {
      const pt = toLocal(e);
      pointer.active = true;
      pointer.sx = pt.x;
      pointer.sy = pt.y;
      pointer.cx = pt.x;
      pointer.cy = pt.y;
      canvas.setPointerCapture(e.pointerId);
      if (autopilotRef.current) setAutopilot(false);
    };
    const onMove = (e: PointerEvent) => {
      if (!pointer.active) return;
      const pt = toLocal(e);
      pointer.cx = pt.x;
      pointer.cy = pt.y;
    };
    const onUp = () => {
      pointer.active = false;
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    let rafId = 0;
    let lastT = performance.now();
    let hudTimer = 0;
    let autoHoldTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - lastT) / 1000);
      lastT = now;

      // 1. Advance planet orbits
      for (const p of planets) {
        p.angle += p.speed * dt;
      }

      const planetPos = (p: Planet) => ({
        x: Math.cos(p.angle) * p.orbitR,
        y: Math.sin(p.angle) * p.orbitR,
      });

      // 2. Determine steering & thrust (Manual Touch-Drag OR Android 17 Autopilot!)
      let desiredThrust = 0;
      let desiredAngle = ship.angle;

      if (pointer.active) {
        const dx = pointer.cx - W / 2;
        const dy = pointer.cy - H / 2;
        const dist = Math.hypot(dx, dy);
        desiredAngle = Math.atan2(dy, dx);
        desiredThrust = clamp(dist / 135, 0.28, 1);
      } else if (autopilotRef.current) {
        const nextTarget = planets.find((p) => !p.landed) ?? planets[0];
        if (ship.landedOn && ship.landedOn === nextTarget) {
          autoHoldTimer += dt;
          if (autoHoldTimer > 1.8) {
            autoHoldTimer = 0;
            // Launch cleanly off planet to next world!
            const pPos = planetPos(ship.landedOn);
            const outAng = Math.atan2(ship.y - pPos.y, ship.x - pPos.x);
            ship.landedOn = null;
            ship.vx = Math.cos(outAng) * 105;
            ship.vy = Math.sin(outAng) * 105;
          }
        } else if (ship.landedOn) {
          autoHoldTimer += dt;
          if (autoHoldTimer > 1.2) {
            autoHoldTimer = 0;
            const pPos = planetPos(ship.landedOn);
            const outAng = Math.atan2(ship.y - pPos.y, ship.x - pPos.x);
            ship.landedOn = null;
            ship.vx = Math.cos(outAng) * 115;
            ship.vy = Math.sin(outAng) * 115;
          }
        } else {
          const tp = planetPos(nextTarget);
          const dx = tp.x - ship.x;
          const dy = tp.y - ship.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          // PD guidance controller toward soft landing on target planet
          const targetSpeed = clamp((dist - nextTarget.radius - 12) * 0.65, 8, 165);
          const desVx = (dx / dist) * targetSpeed;
          const desVy = (dy / dist) * targetSpeed;
          const ax = (desVx - ship.vx) * 2.2;
          const ay = (desVy - ship.vy) * 2.2;
          const aMag = Math.hypot(ax, ay);
          if (aMag > 8) {
            desiredAngle = Math.atan2(ay, ax);
            desiredThrust = clamp(aMag / 160, 0.18, 1);
          }
        }
      }

      // Smooth angular tracking
      let dAng = desiredAngle - ship.angle;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      ship.angle += dAng * Math.min(1, dt * 11);
      ship.thrust = desiredThrust;

      // 3. Physics integration (Landed vs Free Flight with real Star + Planet Gravity)
      if (ship.landedOn) {
        const pPos = planetPos(ship.landedOn);
        const surfAngle = ship.landedOn.angle + ship.landOffsetAngle;
        ship.x = pPos.x + Math.cos(surfAngle) * (ship.landedOn.radius + 9);
        ship.y = pPos.y + Math.sin(surfAngle) * (ship.landedOn.radius + 9);
        ship.angle = surfAngle;
        ship.vx = 0;
        ship.vy = 0;
        if (desiredThrust > 0.35 && pointer.active) {
          // Liftoff!
          ship.landedOn = null;
          ship.vx = Math.cos(surfAngle) * 78 + Math.cos(desiredAngle) * 45;
          ship.vy = Math.sin(surfAngle) * 78 + Math.sin(desiredAngle) * 45;
        }
      } else {
        // Gravity from central star
        let ax = 0;
        let ay = 0;
        const sDistSq = Math.max(STAR_R * STAR_R * 2.5, ship.x * ship.x + ship.y * ship.y);
        const sDist = Math.sqrt(sDistSq);
        const sAcc = (G * STAR_MASS) / (sDistSq * 22);
        ax += (-ship.x / sDist) * sAcc;
        ay += (-ship.y / sDist) * sAcc;

        // Gravity from all 5 planets + landing / bounce detection
        for (const p of planets) {
          const pp = planetPos(p);
          const dx = pp.x - ship.x;
          const dy = pp.y - ship.y;
          const dSq = Math.max((p.radius + 8) * (p.radius + 8), dx * dx + dy * dy);
          const d = Math.sqrt(dSq);
          if (d < p.radius + 140) p.discovered = true;
          const pAcc = (G * p.mass) / (dSq * 14);
          ax += (dx / d) * pAcc;
          ay += (dy / d) * pAcc;

          // Surface contact check
          if (d <= p.radius + 9.5) {
            const nx = (ship.x - pp.x) / d;
            const ny = (ship.y - pp.y) / d;
            const relSpeed = Math.hypot(ship.vx, ship.vy);
            if (relSpeed < 135) {
              // Successful soft landing!
              ship.landedOn = p;
              p.landed = true;
              p.discovered = true;
              const surfAng = Math.atan2(ny, nx);
              ship.landOffsetAngle = surfAng - p.angle;
              p.flagAngle = ship.landOffsetAngle + 0.28;
              ship.vx = 0;
              ship.vy = 0;
              break;
            } else {
              // Elastic bounce off planet surface
              ship.x = pp.x + nx * (p.radius + 10.5);
              ship.y = pp.y + ny * (p.radius + 10.5);
              const dot = ship.vx * nx + ship.vy * ny;
              ship.vx = (ship.vx - 1.55 * dot * nx) * 0.65;
              ship.vy = (ship.vy - 1.55 * dot * ny) * 0.65;
            }
          }
        }

        // Keep ship safely outside the star corona
        if (sDist < STAR_R + 14) {
          const nx = ship.x / sDist;
          const ny = ship.y / sDist;
          ship.x = nx * (STAR_R + 16);
          ship.y = ny * (STAR_R + 16);
          ship.vx = nx * 130;
          ship.vy = ny * 130;
        }

        // Apply main engine thrust
        if (ship.thrust > 0.01) {
          ax += Math.cos(ship.angle) * ship.thrust * 235;
          ay += Math.sin(ship.angle) * ship.thrust * 235;
        }

        // Gentle space drag cap so controls feel snappy and enjoyable
        ship.vx = clamp(ship.vx + ax * dt, -340, 340);
        ship.vy = clamp(ship.vy + ay * dt, -340, 340);
        ship.x += ship.vx * dt;
        ship.y += ship.vy * dt;

        // Soft outer boundary leash so ship never gets lost infinitely far
        const rOrigin = Math.hypot(ship.x, ship.y);
        if (rOrigin > 1250) {
          ship.vx -= (ship.x / rOrigin) * 140 * dt;
          ship.vy -= (ship.y / rOrigin) * 140 * dt;
        }

        ship.trail.push({ x: ship.x, y: ship.y });
        if (ship.trail.length > 75) ship.trail.shift();
      }

      // 4. Render Landroid Space Grid, Orbits, Star, Planets & Vector Spacecraft!
      ctx.fillStyle = '#14151a';
      ctx.fillRect(0, 0, W, H);

      const camX = ship.x;
      const camY = ship.y;
      const toScreenX = (wx: number) => W / 2 + (wx - camX);
      const toScreenY = (wy: number) => H / 2 + (wy - camY);

      // Authentic Landroid subtle dark coordinate grid (exact live_egg_landroid.png!)
      const gridStep = 180;
      const startGX = Math.floor((camX - W / 2) / gridStep) * gridStep;
      const startGY = Math.floor((camY - H / 2) / gridStep) * gridStep;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = startGX; gx <= camX + W / 2 + gridStep; gx += gridStep) {
        const sx = Math.round(toScreenX(gx)) + 0.5;
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
      }
      for (let gy = startGY; gy <= camY + H / 2 + gridStep; gy += gridStep) {
        const sy = Math.round(toScreenY(gy)) + 0.5;
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
      }
      ctx.stroke();

      // Parallax background stars
      ctx.fillStyle = '#ffffff';
      for (const st of bgStars) {
        const sx = W / 2 + (st.x - camX * 0.35);
        const sy = H / 2 + (st.y - camY * 0.35);
        if (sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;
        ctx.globalAlpha = st.a;
        ctx.fillRect(sx, sy, st.r, st.r);
      }
      ctx.globalAlpha = 1;

      // Orbital path rings around central star
      const starSX = toScreenX(0);
      const starSY = toScreenY(0);
      for (const p of planets) {
        ctx.beginPath();
        ctx.arc(starSX, starSY, p.orbitR, 0, Math.PI * 2);
        ctx.strokeStyle = p.landed
          ? 'rgba(97, 221, 130, 0.24)'
          : p.discovered
          ? 'rgba(255, 255, 255, 0.10)'
          : 'rgba(255, 255, 255, 0.045)';
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Central Yellow Star SOL-17
      const starGrad = ctx.createRadialGradient(starSX, starSY, 8, starSX, starSY, STAR_R * 2.1);
      starGrad.addColorStop(0, '#fff9d6');
      starGrad.addColorStop(0.4, '#ffd24c');
      starGrad.addColorStop(0.65, 'rgba(255, 174, 48, 0.28)');
      starGrad.addColorStop(1, 'rgba(255, 174, 48, 0)');
      ctx.fillStyle = starGrad;
      ctx.beginPath();
      ctx.arc(starSX, starSY, STAR_R * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe57f';
      ctx.beginPath();
      ctx.arc(starSX, starSY, STAR_R, 0, Math.PI * 2);
      ctx.fill();

      // Planets + Atmosphere Halos + Landed Android Flags + Off-Screen Nav Pointers!
      let nearestPlanet = planets[0];
      let nearestDist = Infinity;

      for (const p of planets) {
        const pp = planetPos(p);
        const px = toScreenX(pp.x);
        const py = toScreenY(pp.y);
        const dShip = Math.hypot(pp.x - ship.x, pp.y - ship.y) - p.radius;
        if (dShip < nearestDist) {
          nearestDist = dShip;
          nearestPlanet = p;
        }

        // Atmosphere halo
        ctx.fillStyle = p.atmoColor;
        ctx.beginPath();
        ctx.arc(px, py, p.radius + 11, 0, Math.PI * 2);
        ctx.fill();

        // Planet body
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle terminator shadow away from star
        const awayAng = Math.atan2(pp.y, pp.x);
        ctx.fillStyle = 'rgba(10, 12, 18, 0.34)';
        ctx.beginPath();
        ctx.arc(px, py, p.radius, awayAng - Math.PI / 2, awayAng + Math.PI / 2);
        ctx.fill();

        // Planted Emerald Flag when landed!
        if (p.landed) {
          const fa = p.angle + p.flagAngle;
          const fx0 = px + Math.cos(fa) * p.radius;
          const fy0 = py + Math.sin(fa) * p.radius;
          const fx1 = px + Math.cos(fa) * (p.radius + 16);
          const fy1 = py + Math.sin(fa) * (p.radius + 16);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(fx0, fy0);
          ctx.lineTo(fx1, fy1);
          ctx.stroke();
          ctx.fillStyle = '#61dd82';
          ctx.beginPath();
          ctx.arc(fx1, fy1, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Planet name label
        ctx.fillStyle = p.landed ? '#61dd82' : 'rgba(255,255,255,0.58)';
        ctx.font = '500 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.name, px, py + p.radius + 18);

        // Radar edge indicator if planet is off-screen
        if (px < 18 || px > W - 18 || py < 80 || py > H - 90) {
          const ang = Math.atan2(py - H / 2, px - W / 2);
          const rx = W / 2 + Math.cos(ang) * 168;
          const ry = H / 2 + Math.sin(ang) * 280;
          ctx.save();
          ctx.translate(clamp(rx, 24, W - 24), clamp(ry, 118, H - 122));
          ctx.rotate(ang);
          ctx.fillStyle = p.landed ? '#61dd82' : p.color;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(-4, -4);
          ctx.lineTo(-4, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Glowing Ship Flight Trail
      if (ship.trail.length > 1) {
        for (let i = 1; i < ship.trail.length; i++) {
          const a = (i / ship.trail.length) * 0.55;
          ctx.strokeStyle = `rgba(120, 212, 255, ${a.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(toScreenX(ship.trail[i - 1].x), toScreenY(ship.trail[i - 1].y));
          ctx.lineTo(toScreenX(ship.trail[i].x), toScreenY(ship.trail[i].y));
          ctx.stroke();
        }
      }

      // Manual Touch Thrust Vector Line
      if (pointer.active) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(W / 2, H / 2);
        ctx.lineTo(pointer.cx, pointer.cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(pointer.cx, pointer.cy, 12, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
        ctx.stroke();
      }

      // Draw Official Android 17 Spacecraft (`ic_spacecraft.xml`) + Thruster Flame!
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(ship.angle);
      if (ship.thrust > 0.05 && !ship.landedOn) {
        const flameLen = 10 + ship.thrust * 18 + Math.random() * 6;
        const grad = ctx.createLinearGradient(-4, 0, -4 - flameLen, 0);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, '#ffbe55');
        grad.addColorStop(1, 'rgba(255, 92, 56, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-3, -4);
        ctx.lineTo(-4 - flameLen, 0);
        ctx.lineTo(-3, 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#14151a';
      ctx.fill(shipPath);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke(shipPath);
      ctx.restore();

      // Throttle telemetry React HUD update to ~10Hz (zero jank!)
      hudTimer += dt;
      if (hudTimer >= 0.1) {
        hudTimer = 0;
        const speed = Math.hypot(ship.vx, ship.vy);
        const landedCount = planets.filter((p) => p.landed).length;
        setTelemetry({
          status: ship.landedOn
            ? `LANDED · ${ship.landedOn.name}`
            : autopilotRef.current
            ? 'AUTOPILOT ACTIVE'
            : ship.thrust > 0.05
            ? 'THRUSTING'
            : 'ADRIFT',
          vel: Math.round(speed),
          alt: Math.max(0, Math.round(nearestDist)),
          targetName: (ship.landedOn ?? nearestPlanet).name,
          landedCount,
          totalBodies: planets.length,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, [stage]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 880,
        background: '#000000',
        color: '#ffffff',
        overflow: 'hidden',
        userSelect: 'none',
        animation: 'eggFadeIn 260ms var(--coui-ease-move) both',
      }}
    >
      {stage === 'platlogo' ? (
        /* ==================== STAGE 1: ANDROID 17 PLATLOGO ==================== */
        <div
          data-no-drag-scroll="true"
          onPointerDown={() => {
            holdingRef.current = true;
          }}
          onPointerUp={() => {
            holdingRef.current = false;
          }}
          onPointerCancel={() => {
            holdingRef.current = false;
          }}
          onPointerLeave={() => {
            holdingRef.current = false;
          }}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            touchAction: 'none',
            cursor: 'pointer',
          }}
        >
          <canvas
            ref={platCanvasRef}
            width={424}
            height={924}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
          />

          {/* Official Extracted Android 17 Mission Patch + Thrust Charge Ring */}
          <div
            ref={patchRef}
            style={{
              position: 'relative',
              width: '240px',
              height: '240px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
              animation: 'eggPatchPop 520ms var(--coui-spring-bouncy) both',
              willChange: 'transform',
            }}
          >
            <svg
              width="240"
              height="240"
              viewBox="0 0 240 240"
              style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)', pointerEvents: 'none' }}
            >
              <circle
                ref={ringProgRef}
                cx="120"
                cy="120"
                r="114"
                fill="none"
                stroke="#61dd82"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 114}
                strokeDashoffset={2 * Math.PI * 114}
                style={{ opacity: 0, filter: 'drop-shadow(0 0 10px rgba(97,221,130,0.8))' }}
              />
            </svg>
            <img
              src="assets/easter/android17_patch.svg"
              alt="Android 17"
              draggable={false}
              style={{
                width: '214px',
                height: '214px',
                borderRadius: '50%',
                boxShadow: '0 14px 48px rgba(179, 31, 127, 0.34), 0 0 28px rgba(97, 221, 130, 0.22)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Subtle Hint at Bottom */}
          <div
            style={{
              position: 'absolute',
              bottom: '68px',
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: 'monospace',
              fontSize: '12px',
              letterSpacing: '0.8px',
              color: 'rgba(255, 255, 255, 0.56)',
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            Удерживайте логотип Android 17 для запуска
          </div>
        </div>
      ) : (
        /* ==================== STAGE 2: ANDROID 17 LANDROID SPACECRAFT GAME ==================== */
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <canvas
            ref={gameCanvasRef}
            data-no-drag-scroll="true"
            width={424}
            height={924}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
              touchAction: 'none',
              cursor: 'crosshair',
            }}
          />

          {/* Top-Left Monospace Telemetry (Android 17 Landroid style) */}
          <div
            style={{
              position: 'absolute',
              top: '56px',
              left: '18px',
              fontFamily: 'monospace',
              fontSize: '11.5px',
              lineHeight: 1.5,
              color: 'rgba(255, 255, 255, 0.72)',
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            <div style={{ color: '#61dd82', fontWeight: 700 }}>ANDROID 17 // LANDROID</div>
            <div>STAR: SOL-17 (CLASS G)</div>
            <div>
              BODIES: {telemetry.landedCount}/{telemetry.totalBodies} LANDED
            </div>
          </div>

          {/* Bottom-Left Live Flight Telemetry */}
          <div
            style={{
              position: 'absolute',
              bottom: '44px',
              left: '18px',
              fontFamily: 'monospace',
              fontSize: '11.5px',
              lineHeight: 1.5,
              color: 'rgba(255, 255, 255, 0.68)',
              pointerEvents: 'none',
              zIndex: 5,
            }}
          >
            <div style={{ color: telemetry.status.startsWith('LANDED') ? '#61dd82' : '#e08de9', fontWeight: 700 }}>
              {telemetry.status}
            </div>
            <div>NEAR: {telemetry.targetName}</div>
            <div>
              ALT: {telemetry.alt}m · VEL: {telemetry.vel} m/s
            </div>
          </div>

          {/* Top-Right Controls: AUTO (Autopilot) + Reset */}
          <div
            style={{
              position: 'absolute',
              top: '54px',
              right: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              zIndex: 8,
            }}
          >
            <button
              type="button"
              onClick={() => setAutopilot((v) => !v)}
              className="oplus-pressable"
              style={{
                height: '34px',
                padding: '0 13px',
                borderRadius: '17px',
                border: autopilot ? '1px solid #61dd82' : '1px solid rgba(255,255,255,0.22)',
                background: autopilot ? 'rgba(97, 221, 130, 0.22)' : 'rgba(255,255,255,0.08)',
                color: autopilot ? '#61dd82' : '#ffffff',
                fontFamily: 'monospace',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              AUTO
            </button>
            <button
              type="button"
              aria-label="Сбросить полёт"
              onClick={() => resetTriggerRef.current?.()}
              className="oplus-pressable"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Subtle Back/Close Button (top-left on PlatLogo, bottom-right on Landroid so telemetry stays unobstructed!) */}
      <button
        type="button"
        aria-label="Закрыть пасхалку"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onClose}
        className="oplus-pressable"
        style={{
          position: 'absolute',
          ...(stage === 'platlogo' ? { top: '54px', left: '18px' } : { bottom: '42px', right: '16px' }),
          width: '38px',
          height: '38px',
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.10)',
          backdropFilter: 'blur(12px)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 12,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Warp Launch White Flash Transition */}
      {warpFlash && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#ffffff',
            zIndex: 20,
            pointerEvents: 'none',
            animation: 'eggWarpFlash 540ms ease-out forwards',
          }}
        />
      )}

      <style>{`
        @keyframes eggFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes eggPatchPop {
          from { opacity: 0; transform: scale(0.45) rotate(-18deg); }
          to { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes eggWarpFlash {
          0% { opacity: 0; }
          35% { opacity: 0.96; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};
