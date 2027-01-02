"use client";

import { useEffect, useRef } from "react";
import type { SpaceFxSettings } from "@/lib/types";

interface SpaceCanvasProps {
  fx: SpaceFxSettings;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  hue: string;
}

interface MilkyDust {
  radius: number; // normalized 0.04..1.0 from galactic core
  angle: number; // current orbital angle
  r: number;
  alpha: number;
  angularSpeed: number;
  color: string;
}

interface BlackHole {
  rx: number; // viewport relative x (0..1)
  ry: number; // viewport relative y (0..1)
  radius: number; // event horizon radius
  gravityRadius: number; // capture radius
  tilt: number; // accretion disk tilt angle
  spin: number;
  pulse: number; // 0..1 flash when absorbing a star
  parallaxFactor: number;
}

interface FallingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: string;
  alpha: number;
  trail: { x: number; y: number }[];
  capturedBy: number | null; // blackHole index
  alive: boolean;
  age: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const STAR_COLORS = ["#ffffff", "#d8e4ff", "#ffe9c4", "#b9e6ff", "#ffd1dc", "#fff099"];
const MILKY_COLORS = [
  "rgba(148, 163, 255, ",
  "rgba(205, 170, 255, ",
  "rgba(255, 224, 185, ",
  "rgba(120, 215, 255, ",
];

export function SpaceCanvas({ fx }: SpaceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxRef = useRef<SpaceFxSettings>(fx);

  useEffect(() => {
    fxRef.current = fx;
  }, [fx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let scrollY = window.scrollY;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const isMobile = () => width < 768;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Background twinkling stars
    const bgStarCount = isMobile() ? 130 : 260;
    const bgStars: BgStar[] = Array.from({ length: bgStarCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() < 0.14 ? 1.5 + Math.random() * 1.1 : 0.45 + Math.random() * 1.0,
      baseAlpha: 0.25 + Math.random() * 0.7,
      twinkleSpeed: 0.6 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      hue: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    }));

    // Build realistic Spiral Milky Way Galaxy offscreen texture (core bar + 4 spiral arms + H-II nebulae + dust)
    const galaxySize = 720;
    const galaxyCanvas = document.createElement("canvas");
    galaxyCanvas.width = galaxySize;
    galaxyCanvas.height = galaxySize;
    const gctx = galaxyCanvas.getContext("2d");
    if (gctx) {
      const cx = galaxySize / 2;
      const cy = galaxySize / 2;
      const maxR = galaxySize * 0.46;

      // 1. Soft outer galactic halo glow
      const haloGrad = gctx.createRadialGradient(cx, cy, 4, cx, cy, maxR);
      haloGrad.addColorStop(0, "rgba(255, 232, 195, 0.34)");
      haloGrad.addColorStop(0.14, "rgba(255, 200, 145, 0.22)");
      haloGrad.addColorStop(0.35, "rgba(130, 155, 235, 0.11)");
      haloGrad.addColorStop(0.65, "rgba(75, 105, 195, 0.04)");
      haloGrad.addColorStop(1, "rgba(6, 9, 19, 0)");
      gctx.fillStyle = haloGrad;
      gctx.beginPath();
      gctx.arc(cx, cy, maxR, 0, Math.PI * 2);
      gctx.fill();

      // 2. Elliptical warm galactic core bar
      gctx.save();
      gctx.translate(cx, cy);
      gctx.rotate(0.4);
      gctx.scale(1.45, 0.68);
      const barGrad = gctx.createRadialGradient(0, 0, 2, 0, 0, maxR * 0.24);
      barGrad.addColorStop(0, "rgba(255, 248, 230, 0.48)");
      barGrad.addColorStop(0.45, "rgba(255, 212, 155, 0.24)");
      barGrad.addColorStop(1, "rgba(255, 180, 120, 0)");
      gctx.fillStyle = barGrad;
      gctx.beginPath();
      gctx.arc(0, 0, maxR * 0.24, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();

      // 3. Four logarithmic spiral arms with blue-white star clouds & pink H-II nebulae
      const armCount = 4;
      for (let arm = 0; arm < armCount; arm++) {
        const armOffset = (arm / armCount) * Math.PI * 2;
        const steps = 110;
        for (let s = 4; s < steps; s++) {
          const frac = s / steps;
          const r = frac * maxR * 0.96;
          const theta = armOffset + frac * 3.6 + Math.sin(frac * 6) * 0.08;
          const jitterR = (Math.random() - 0.5) * (14 + frac * 34);
          const jitterA = (Math.random() - 0.5) * (0.28 + frac * 0.18);
          const px = cx + Math.cos(theta + jitterA) * (r + jitterR);
          const py = cy + Math.sin(theta + jitterA) * (r + jitterR);

          const blobR = 8 + frac * 24;
          const fade = (1 - frac * 0.78) * (arm % 2 === 0 ? 1 : 0.78);
          const isHII = Math.random() < 0.14 && frac > 0.22 && frac < 0.8;

          const bGrad = gctx.createRadialGradient(px, py, 0, px, py, blobR);
          if (isHII) {
            bGrad.addColorStop(0, `rgba(255, 130, 195, ${(0.085 * fade).toFixed(3)})`);
            bGrad.addColorStop(1, "rgba(255, 130, 195, 0)");
          } else if (frac < 0.32) {
            bGrad.addColorStop(0, `rgba(255, 218, 170, ${(0.07 * fade).toFixed(3)})`);
            bGrad.addColorStop(1, "rgba(255, 218, 170, 0)");
          } else {
            bGrad.addColorStop(0, `rgba(140, 185, 255, ${(0.068 * fade).toFixed(3)})`);
            bGrad.addColorStop(1, "rgba(140, 185, 255, 0)");
          }
          gctx.fillStyle = bGrad;
          gctx.beginPath();
          gctx.arc(px, py, blobR, 0, Math.PI * 2);
          gctx.fill();
        }
      }

      // 4. Fine embedded star cluster pinpoints baked into spiral arms
      for (let i = 0; i < 950; i++) {
        const arm = i % armCount;
        const frac = Math.pow(Math.random(), 0.75);
        const r = (0.04 + frac * 0.92) * maxR;
        const spread = (Math.random() + Math.random() - 1) * (0.28 + frac * 0.25);
        const theta = (arm / armCount) * Math.PI * 2 + frac * 3.6 + spread;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        const sr = Math.random() < 0.12 ? 1.3 : 0.65;
        const alpha = (0.2 + Math.random() * 0.55) * (1 - frac * 0.65);
        gctx.fillStyle =
          frac < 0.28
            ? `rgba(255, 232, 198, ${alpha.toFixed(2)})`
            : `rgba(198, 222, 255, ${alpha.toFixed(2)})`;
        gctx.beginPath();
        gctx.arc(px, py, sr, 0, Math.PI * 2);
        gctx.fill();
      }
    }

    // Live differential-orbiting stars along the spiral arms
    const milkyCount = isMobile() ? 150 : 300;
    const milkyDust: MilkyDust[] = Array.from({ length: milkyCount }, (_, idx) => {
      const arm = idx % 4;
      const frac = 0.08 + Math.pow(Math.random(), 0.85) * 0.88;
      const spread = (Math.random() + Math.random() - 1) * 0.35;
      return {
        radius: frac,
        angle: (arm / 4) * Math.PI * 2 + frac * 3.6 + spread,
        r: Math.random() < 0.15 ? 1.5 : 0.7 + Math.random() * 0.6,
        alpha: (0.25 + Math.random() * 0.6) * (1 - frac * 0.55),
        angularSpeed: (0.018 + (1 - frac) * 0.032),
        color:
          frac < 0.28
            ? "rgba(255, 224, 185, "
            : MILKY_COLORS[Math.floor(Math.random() * MILKY_COLORS.length)],
      };
    });

    // Strategic Black Hole presets (Ref #8 Gargantua style)
    const blackHolePresets: BlackHole[] = [
      {
        rx: 0.87,
        ry: 0.26,
        radius: 22,
        gravityRadius: 210,
        tilt: -0.32,
        spin: 0,
        pulse: 0,
        parallaxFactor: 0.035,
      },
      {
        rx: 0.12,
        ry: 0.68,
        radius: 26,
        gravityRadius: 235,
        tilt: 0.28,
        spin: 1.5,
        pulse: 0,
        parallaxFactor: 0.05,
      },
      {
        rx: 0.82,
        ry: 0.8,
        radius: 19,
        gravityRadius: 195,
        tilt: -0.22,
        spin: 3.1,
        pulse: 0,
        parallaxFactor: 0.025,
      },
      {
        rx: 0.22,
        ry: 0.22,
        radius: 17,
        gravityRadius: 175,
        tilt: 0.4,
        spin: 4.2,
        pulse: 0,
        parallaxFactor: 0.04,
      },
    ];

    const getActiveBlackHoles = () => {
      const requested = Math.max(0, Math.min(4, Math.round(fxRef.current.blackHoleCount)));
      const cap = isMobile() ? Math.min(requested, 2) : requested;
      return blackHolePresets.slice(0, cap);
    };

    const getBlackHolePos = (bh: BlackHole) => {
      const shiftY = ((scrollY * bh.parallaxFactor) % (height * 0.45)) - height * 0.12;
      const x = bh.rx * width;
      const y = ((bh.ry * height - shiftY) % (height + 160) + (height + 160)) % (height + 160) - 80;
      return { x, y };
    };

    const fallingStars: FallingStar[] = [];
    const sparks: Spark[] = [];

    const spawnSparks = (x: number, y: number, count: number, color: string) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.45,
          color,
          size: 1 + Math.random() * 2,
        });
      }
    };

    // Click anywhere on body -> spawn falling star with unique downward direction
    // If near a black hole -> curved gravitational capture into event horizon!
    const handlePointerDown = (e: PointerEvent) => {
      if (!fxRef.current.starfallEnabled) return;

      const x = e.clientX;
      const y = e.clientY;
      const holes = getActiveBlackHoles();
      const gravityScale = fxRef.current.blackHoleGravity || 1.2;

      let capturedIdx: number | null = null;
      let nearestDist = Infinity;

      holes.forEach((bh, idx) => {
        const pos = getBlackHolePos(bh);
        const d = Math.hypot(pos.x - x, pos.y - y);
        if (d < bh.gravityRadius * gravityScale && d < nearestDist) {
          nearestDist = d;
          capturedIdx = idx;
        }
      });

      let vx: number;
      let vy: number;
      const hue =
        capturedIdx !== null
          ? "#ffe0a3"
          : STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];

      if (capturedIdx !== null) {
        // Give star tangential orbital velocity so it spirals dramatically into the black hole!
        const bh = holes[capturedIdx];
        const pos = getBlackHolePos(bh);
        const dx = pos.x - x;
        const dy = pos.y - y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const nx = dx / dist;
        const ny = dy / dist;
        // Tangential vector (perpendicular) + inward pull
        const dir = Math.random() < 0.5 ? 1 : -1;
        const tangentialSpeed = 180 + Math.random() * 140;
        const inwardSpeed = 70 + Math.random() * 60;
        vx = -ny * tangentialSpeed * dir + nx * inwardSpeed;
        vy = nx * tangentialSpeed * dir + ny * inwardSpeed;
      } else {
        // Every click gets a fresh randomized downward angle (between 22° and 158°)
        const angle = (22 + Math.random() * 136) * (Math.PI / 180);
        const speed = 260 + Math.random() * 320;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      }

      fallingStars.push({
        x,
        y,
        vx,
        vy,
        size: 2.6 + Math.random() * 1.8,
        hue,
        alpha: 1,
        trail: [{ x, y }],
        capturedBy: capturedIdx,
        alive: true,
        age: 0,
      });

      spawnSparks(x, y, 7, hue);
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    const drawHudGridAndReticles = () => {
      if (!fxRef.current.hudGridEnabled) return;

      ctx.save();

      // Retro CRT glowing '+' crosshair reticles (Ref #4)
      const reticles = [
        { x: width * 0.16, y: height * 0.24 },
        { x: width * 0.52, y: height * 0.16 },
        { x: width * 0.78, y: height * 0.58 },
        { x: width * 0.34, y: height * 0.79 },
      ];

      reticles.forEach((ret, idx) => {
        const pulse = 0.28 + 0.18 * Math.sin(elapsed * 1.4 + idx * 1.7);
        ctx.strokeStyle = `rgba(116, 174, 255, ${pulse})`;
        ctx.lineWidth = 1.25;
        ctx.shadowColor = "rgba(90, 160, 255, 0.6)";
        ctx.shadowBlur = 8;

        const arm = 9;
        const gap = 3.5;
        ctx.beginPath();
        ctx.moveTo(ret.x - arm, ret.y);
        ctx.lineTo(ret.x - gap, ret.y);
        ctx.moveTo(ret.x + gap, ret.y);
        ctx.lineTo(ret.x + arm, ret.y);
        ctx.moveTo(ret.x, ret.y - arm);
        ctx.lineTo(ret.x, ret.y - gap);
        ctx.moveTo(ret.x, ret.y + gap);
        ctx.lineTo(ret.x, ret.y + arm);
        ctx.stroke();

        // Center dot
        ctx.fillStyle = `rgba(170, 210, 255, ${pulse + 0.2})`;
        ctx.beginPath();
        ctx.arc(ret.x, ret.y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    };

    const drawMilkyWay = (dt: number) => {
      if (!fxRef.current.milkyWayEnabled) return;

      const speedMult = fxRef.current.milkyWaySpeed || 1;
      const parallaxY = -(scrollY * 0.05) % (height * 0.45);
      const galRadius = Math.min(width, height) * (isMobile() ? 0.54 : 0.58);
      const spinAngle = elapsed * 0.035 * speedMult;

      ctx.save();
      ctx.translate(width * 0.52, height * 0.5 + parallaxY * 0.25);
      // 2.5D perspective tilt so the full spiral galaxy disc looks realistic in deep space
      ctx.rotate(-0.24);
      ctx.scale(1, 0.56);

      // Draw slowly rotating pre-rendered spiral galaxy disc
      ctx.save();
      ctx.rotate(spinAngle);
      ctx.globalAlpha = 0.88;
      ctx.drawImage(
        galaxyCanvas,
        -galRadius,
        -galRadius,
        galRadius * 2,
        galRadius * 2
      );
      ctx.restore();

      // Overlay live differential-orbiting stars along the spiral arms
      const maxR = galRadius * 0.92;
      for (const p of milkyDust) {
        p.angle += p.angularSpeed * speedMult * dt;
        const r = p.radius * maxR;
        const px = Math.cos(p.angle + spinAngle * 0.45) * r;
        const py = Math.sin(p.angle + spinAngle * 0.45) * r;

        ctx.fillStyle = `${p.color}${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    // Pre-rendered ultra-soft cosmic indigo/blue/violet accretion mist (zero gold, zero sharp rings!)
    const bhTexSize = 256;
    const bhDiskCanvas = document.createElement("canvas");
    bhDiskCanvas.width = bhTexSize;
    bhDiskCanvas.height = bhTexSize;
    const bdCtx = bhDiskCanvas.getContext("2d");
    if (bdCtx) {
      const bc = bhTexSize / 2;
      bdCtx.filter = "blur(6px)";

      // Soft misty cosmic blue-violet plasma disk
      const baseGlow = bdCtx.createRadialGradient(bc, bc, 18, bc, bc, bc - 8);
      baseGlow.addColorStop(0, "rgba(186, 210, 255, 0.36)");
      baseGlow.addColorStop(0.28, "rgba(125, 148, 245, 0.28)");
      baseGlow.addColorStop(0.55, "rgba(139, 92, 246, 0.16)");
      baseGlow.addColorStop(0.8, "rgba(67, 56, 202, 0.06)");
      baseGlow.addColorStop(1, "rgba(6, 9, 19, 0)");
      bdCtx.fillStyle = baseGlow;
      bdCtx.beginPath();
      bdCtx.arc(bc, bc, bc - 8, 0, Math.PI * 2);
      bdCtx.fill();

      // Subtle blurred swirling nebula wisps (no sharp strokes)
      for (let i = 0; i < 32; i++) {
        const startA = Math.random() * Math.PI * 2;
        const arcLen = 0.9 + Math.random() * 1.8;
        const rr = 34 + Math.random() * 68;
        const blueHue = Math.random() < 0.55;
        bdCtx.strokeStyle = blueHue
          ? `rgba(147, 197, 253, ${(0.08 + Math.random() * 0.12).toFixed(2)})`
          : `rgba(167, 139, 250, ${(0.07 + Math.random() * 0.12).toFixed(2)})`;
        bdCtx.lineWidth = 5 + Math.random() * 8;
        bdCtx.lineCap = "round";
        bdCtx.beginPath();
        bdCtx.arc(bc, bc, rr, startA, startA + arcLen);
        bdCtx.stroke();
      }
      bdCtx.filter = "none";
    }

    const drawBlackHoles = (dt: number) => {
      const holes = getActiveBlackHoles();
      const gravityScale = fxRef.current.blackHoleGravity || 1.2;

      holes.forEach((bh) => {
        bh.spin += dt * 0.35;
        bh.pulse = Math.max(0, bh.pulse - dt * 1.6);
        const { x, y } = getBlackHolePos(bh);
        const r = isMobile() ? bh.radius * 0.82 : bh.radius;
        const pulseBoost = 1 + bh.pulse * 0.28;

        ctx.save();
        ctx.translate(x, y);

        // 1. Wide soft gravitational distortion aura (deep space indigo-blue, zero gold)
        const auraR = r * 4.4 * pulseBoost;
        const auraGrad = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, auraR);
        auraGrad.addColorStop(0, `rgba(130, 160, 255, ${(0.22 + bh.pulse * 0.2).toFixed(3)})`);
        auraGrad.addColorStop(0.32, `rgba(110, 118, 240, ${(0.14 + bh.pulse * 0.12).toFixed(3)})`);
        auraGrad.addColorStop(0.62, `rgba(92, 72, 190, ${(0.06 + bh.pulse * 0.06).toFixed(3)})`);
        auraGrad.addColorStop(1, "rgba(6, 9, 19, 0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.rotate(bh.tilt);

        // 2. Soft blurred lensing mist halo around the singularity
        const lensGrad = ctx.createRadialGradient(0, -r * 0.08, r * 0.65, 0, -r * 0.08, r * 2.25 * pulseBoost);
        lensGrad.addColorStop(0, "rgba(190, 212, 255, 0.32)");
        lensGrad.addColorStop(0.35, "rgba(128, 148, 246, 0.18)");
        lensGrad.addColorStop(0.68, "rgba(105, 84, 210, 0.07)");
        lensGrad.addColorStop(1, "rgba(6, 9, 19, 0)");
        ctx.fillStyle = lensGrad;
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.08, r * 2.15 * pulseBoost, r * 1.55 * pulseBoost, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3. Tilted misty accretion swirl
        const diskR = r * 3.4 * pulseBoost;
        ctx.save();
        ctx.scale(1, 0.32);
        ctx.rotate(bh.spin);
        ctx.globalAlpha = 0.78;
        ctx.drawImage(bhDiskCanvas, -diskR, -diskR, diskR * 2, diskR * 2);
        ctx.restore();

        // 4. Soft feathered singularity core (deep cosmic void #050814 blending smoothly — NO sharp black cutout!)
        const coreGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.38);
        coreGrad.addColorStop(0, "rgba(5, 8, 18, 0.94)");
        coreGrad.addColorStop(0.52, "rgba(6, 10, 24, 0.85)");
        coreGrad.addColorStop(0.74, "rgba(14, 20, 44, 0.52)");
        coreGrad.addColorStop(0.88, "rgba(140, 170, 248, 0.22)");
        coreGrad.addColorStop(1, "rgba(100, 130, 235, 0)");
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
        ctx.fill();

        // 5. Soft misty foreground distortion veil (replaces sharp white/gold equator line)
        ctx.save();
        ctx.scale(1, 0.28);
        const frontVeil = ctx.createLinearGradient(-r * 2.8, 0, r * 2.8, 0);
        frontVeil.addColorStop(0, "rgba(120, 130, 240, 0)");
        frontVeil.addColorStop(0.28, "rgba(147, 180, 253, 0.22)");
        frontVeil.addColorStop(0.5, "rgba(210, 228, 255, 0.42)");
        frontVeil.addColorStop(0.72, "rgba(147, 180, 253, 0.22)");
        frontVeil.addColorStop(1, "rgba(120, 130, 240, 0)");
        ctx.strokeStyle = frontVeil;
        ctx.lineWidth = r * 0.45;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.55 * pulseBoost, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.restore();

        // 6. Soft absorption ripple when a star falls into the black hole
        if (bh.pulse > 0.02) {
          ctx.strokeStyle = `rgba(186, 212, 255, ${(bh.pulse * 0.42).toFixed(2)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r * (1.25 + (1 - bh.pulse) * 3.0), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
        ctx.restore();
      });
    };

    const updateAndDrawStars = (dt: number) => {
      const holes = getActiveBlackHoles();
      const gravityScale = fxRef.current.blackHoleGravity || 1.2;

      for (let i = fallingStars.length - 1; i >= 0; i--) {
        const s = fallingStars[i];
        s.age += dt;

        // Check if a free-falling star passes close to any black hole
        if (s.capturedBy === null) {
          for (let hIdx = 0; hIdx < holes.length; hIdx++) {
            const bh = holes[hIdx];
            const pos = getBlackHolePos(bh);
            const dist = Math.hypot(pos.x - s.x, pos.y - s.y);
            if (dist < bh.gravityRadius * 0.85 * gravityScale) {
              s.capturedBy = hIdx;
              break;
            }
          }
        }

        if (s.capturedBy !== null && holes[s.capturedBy]) {
          const bh = holes[s.capturedBy];
          const pos = getBlackHolePos(bh);
          const dx = pos.x - s.x;
          const dy = pos.y - s.y;
          const dist = Math.max(1, Math.hypot(dx, dy));

          // Strong inward gravitational pull + slight angular drag so it spirals IN
          const pull = (95000 * gravityScale) / Math.max(dist * dist * 0.25, 180);
          s.vx += (dx / dist) * pull * dt;
          s.vy += (dy / dist) * pull * dt;
          // Damping ensures capture rather than escaping forever
          s.vx *= 0.982;
          s.vy *= 0.982;

          s.x += s.vx * dt;
          s.y += s.vy * dt;

          // Shrink slightly as it enters event horizon
          if (dist < bh.radius * 1.1) {
            bh.pulse = 1;
            spawnSparks(pos.x, pos.y, 14, "#ffe2a8");
            fallingStars.splice(i, 1);
            continue;
          }
        } else {
          // Natural falling star physics: gentle downward acceleration
          s.vy += 180 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }

        s.trail.push({ x: s.x, y: s.y });
        const maxTrail = s.capturedBy !== null ? 24 : 18;
        if (s.trail.length > maxTrail) s.trail.shift();

        // Remove if off-screen or expired
        if (
          s.y > height + 120 ||
          s.x < -160 ||
          s.x > width + 160 ||
          s.age > 7
        ) {
          fallingStars.splice(i, 1);
          continue;
        }

        // Draw luminous trail
        if (s.trail.length > 1) {
          for (let t = 1; t < s.trail.length; t++) {
            const p0 = s.trail[t - 1];
            const p1 = s.trail[t];
            const ratio = t / s.trail.length;
            ctx.strokeStyle = s.hue;
            ctx.globalAlpha = ratio * 0.78;
            ctx.lineWidth = s.size * ratio * 1.3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }

        // Draw glowing star head (4-point sparkle)
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = s.hue;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, s.size, 0, Math.PI * 2);
        ctx.fill();

        // Star glint cross
        ctx.strokeStyle = s.hue;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-s.size * 2.5, 0);
        ctx.lineTo(s.size * 2.5, 0);
        ctx.moveTo(0, -s.size * 2.5);
        ctx.lineTo(0, s.size * 2.5);
        ctx.stroke();
        ctx.restore();
      }

      // Draw sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Deep cosmic gradient background (Ref #2 & #3)
      const bgGrad = ctx.createRadialGradient(
        width * 0.65,
        height * 0.25,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9
      );
      bgGrad.addColorStop(0, "#101933");
      bgGrad.addColorStop(0.45, "#090f1f");
      bgGrad.addColorStop(1, "#050811");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Layer 1: Moving Milky Way Galaxy
      drawMilkyWay(dt);

      // Layer 2: Twinkling starfield
      for (const st of bgStars) {
        const twinkle =
          st.baseAlpha * (0.55 + 0.45 * Math.sin(elapsed * st.twinkleSpeed + st.phase));
        const sy = ((st.y * height - scrollY * 0.04) % height + height) % height;
        ctx.fillStyle = st.hue;
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(st.x * width, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Layer 3: Subtle NASA grid + retro '+' HUD reticles
      drawHudGridAndReticles();

      // Layer 4: Interactive Black Holes
      drawBlackHoles(dt);

      // Layer 5: Click-spawned Falling Stars + Gravity Capture
      updateAndDrawStars(dt);

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="crt-scanlines pointer-events-none fixed inset-0 z-[1] opacity-40"
      />
    </>
  );
}
