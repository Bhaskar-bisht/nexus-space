"use client";

import { useEffect, useRef, useState } from "react";

interface HeroMoonProps {
  badgeText: string;
}

interface RopeNode {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
}

export function HeroMoon({ badgeText }: HeroMoonProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const moonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ropeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  // 1. Render soft dusty glowing NASA Moon
  useEffect(() => {
    const canvas = moonCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 440;
    canvas.width = size;
    canvas.height = size;

    const img = new Image();
    img.src = "/textures/earth/moon_1024.jpg";

    let rafId = 0;
    let active = true;

    img.onload = () => {
      if (!active) return;
      const texCanvas = document.createElement("canvas");
      texCanvas.width = img.width;
      texCanvas.height = img.height;
      const tctx = texCanvas.getContext("2d");
      if (!tctx) return;
      tctx.drawImage(img, 0, 0);
      const texData = tctx.getImageData(0, 0, img.width, img.height).data;
      const tw = img.width;
      const th = img.height;

      const outImg = ctx.createImageData(size, size);
      const out = outImg.data;
      const r = size / 2;

      const pixelCoords: { idx: number; uBase: number; v: number; shade: number; alpha: number }[] = [];
      for (let py = 0; py < size; py++) {
        const ny = (py - r) / r;
        for (let px = 0; px < size; px++) {
          const nx = (px - r) / r;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1) continue;

          const nz = Math.sqrt(1 - d2);
          const lat = Math.asin(-ny);
          const lon = Math.atan2(nx, nz);
          const uBase = (lon / (2 * Math.PI) + 0.5) % 1;
          const v = 0.5 - lat / Math.PI;

          const lightDot = Math.max(0, nx * -0.2 + ny * -0.2 + nz * 0.96);
          const limb = Math.pow(nz, 0.16);
          const shade = (0.78 + 0.34 * lightDot) * limb;
          const edgeAlpha = d2 > 0.96 ? Math.max(0, (1 - d2) / 0.04) * 255 : 255;

          pixelCoords.push({
            idx: (py * size + px) * 4,
            uBase,
            v,
            shade,
            alpha: Math.round(edgeAlpha),
          });
        }
      }

      let rotOffset = 0.48;
      let lastTime = performance.now();

      const drawFrame = (now: number) => {
        if (!active) return;
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        rotOffset = (rotOffset + dt * 0.003) % 1;

        for (let i = 0; i < pixelCoords.length; i++) {
          const p = pixelCoords[i];
          const u = (p.uBase + rotOffset) % 1;
          const fx = u * (tw - 1);
          const fy = p.v * (th - 1);
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const x1 = Math.min(tw - 1, x0 + 1);
          const y1 = Math.min(th - 1, y0 + 1);
          const dx = fx - x0;
          const dy = fy - y0;

          const s00 = texData[(y0 * tw + x0) * 4];
          const s10 = texData[(y0 * tw + x1) * 4];
          const s01 = texData[(y1 * tw + x0) * 4];
          const s11 = texData[(y1 * tw + x1) * 4];
          const sample =
            s00 * (1 - dx) * (1 - dy) +
            s10 * dx * (1 - dy) +
            s01 * (1 - dx) * dy +
            s11 * dx * dy;

          const raw = sample * 0.26 + 174;
          const lum = Math.min(255, raw * p.shade);
          out[p.idx] = Math.min(255, Math.round(lum * 0.97));
          out[p.idx + 1] = Math.min(255, Math.round(lum * 0.99));
          out[p.idx + 2] = Math.min(255, Math.round(lum * 1.03));
          out[p.idx + 3] = p.alpha;
        }

        ctx.putImageData(outImg, 0, 0);
        rafId = window.requestAnimationFrame(drawFrame);
      };

      rafId = window.requestAnimationFrame(drawFrame);
    };

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // 2. Realistic Interactive Hanging Rope Physics (Navbar -> hanging badge, full-viewport so it never clips!)
  useEffect(() => {
    const container = containerRef.current;
    const ropeCanvas = ropeCanvasRef.current;
    if (!container || !ropeCanvas) return;
    const ctx = ropeCanvas.getContext("2d");
    if (!ctx) return;

    const NODE_COUNT = 15;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeRope = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ropeCanvas.width = Math.floor(vw * dpr);
      ropeCanvas.height = Math.floor(vh * dpr);
      ropeCanvas.style.width = `${vw}px`;
      ropeCanvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeRope();

    const getAnchor = () => {
      const rect = container.getBoundingClientRect();
      const anchorX = rect.left + rect.width / 2;
      // Attach directly to the bottom edge of the fixed 64px navbar
      const anchorY = Math.min(rect.top + rect.height * 0.35, 64);
      const targetEndY = rect.top + rect.height / 2 - 14;
      const segLen = Math.max(8, (targetEndY - anchorY) / (NODE_COUNT - 1));
      return { anchorX, anchorY, segLen, rect };
    };

    const init = getAnchor();
    const nodes: RopeNode[] = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: init.anchorX + Math.sin(i * 0.25) * 1.5,
      y: init.anchorY + i * init.segLen,
      oldX: init.anchorX + Math.sin(i * 0.25) * 1.5,
      oldY: init.anchorY + i * init.segLen,
    }));

    let draggedIdx: number | null = null;
    let lastPointer = { x: 0, y: 0, active: false };

    const handlePointerDown = (e: PointerEvent) => {
      const px = e.clientX;
      const py = e.clientY;
      let bestIdx = -1;
      let bestDist = 48;
      for (let i = 1; i < nodes.length; i++) {
        const d = Math.hypot(nodes[i].x - px, nodes[i].y - py);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const last = nodes[nodes.length - 1];
      if (Math.abs(py - last.y) < 38 && Math.abs(px - last.x) < 190) {
        bestIdx = nodes.length - 1;
      }

      if (bestIdx > 0) {
        draggedIdx = bestIdx;
        lastPointer = { x: px, y: py, active: true };
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const px = e.clientX;
      const py = e.clientY;
      const vx = lastPointer.active ? px - lastPointer.x : 0;
      const vy = lastPointer.active ? py - lastPointer.y : 0;
      lastPointer = { x: px, y: py, active: true };

      if (draggedIdx !== null) {
        nodes[draggedIdx].x = px;
        nodes[draggedIdx].y = py;
        nodes[draggedIdx].oldX = px - vx * 0.65;
        nodes[draggedIdx].oldY = py - vy * 0.65;
        return;
      }

      if (Math.abs(vx) + Math.abs(vy) > 0.5) {
        for (let i = 1; i < nodes.length; i++) {
          const d = Math.hypot(nodes[i].x - px, nodes[i].y - py);
          if (d < 44) {
            const influence = (1 - d / 44) * 0.55;
            nodes[i].oldX -= vx * influence;
            nodes[i].oldY -= vy * influence * 0.4;
          }
        }
      }
    };

    const handlePointerUp = () => {
      draggedIdx = null;
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("resize", resizeRope);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const { anchorX, anchorY, segLen, rect } = getAnchor();

      ctx.clearRect(0, 0, vw, vh);

      // Hide rope once Hero section scrolls above the navbar
      if (rect.bottom < 70 || rect.top > vh) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      // Verlet integration
      const damping = 0.986;
      const gravity = 980;
      for (let i = 1; i < nodes.length; i++) {
        if (i === draggedIdx) continue;
        const n = nodes[i];
        const vx = (n.x - n.oldX) * damping;
        const vy = (n.y - n.oldY) * damping;
        n.oldX = n.x;
        n.oldY = n.y;
        n.x += vx;
        n.y += vy + gravity * dt * dt;
      }

      if (draggedIdx !== nodes.length - 1) {
        nodes[nodes.length - 1].y += 260 * dt * dt;
      }

      // Distance constraints
      for (let iter = 0; iter < 12; iter++) {
        nodes[0].x = anchorX;
        nodes[0].y = anchorY;
        nodes[0].oldX = anchorX;
        nodes[0].oldY = anchorY;

        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(0.0001, Math.hypot(dx, dy));
          const diff = (dist - segLen) / dist;

          if (i === 0 || i === draggedIdx) {
            if (i + 1 !== draggedIdx) {
              b.x -= dx * diff;
              b.y -= dy * diff;
            }
          } else if (i + 1 === draggedIdx) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      // Sample smooth spline points along the Verlet chain
      const samples: { x: number; y: number; nx: number; ny: number; s: number }[] = [];
      let arcLen = 0;
      const subSteps = 6;
      for (let i = 0; i < nodes.length - 1; i++) {
        const p0 = i > 0 ? nodes[i - 1] : nodes[i];
        const p1 = nodes[i];
        const p2 = nodes[i + 1];
        const p3 = i + 2 < nodes.length ? nodes[i + 2] : nodes[i + 1];

        for (let k = 0; k < subSteps; k++) {
          const t = k / subSteps;
          const t2 = t * t;
          const t3 = t2 * t;
          const x =
            0.5 *
            (2 * p1.x +
              (-p0.x + p2.x) * t +
              (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
              (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
          const y =
            0.5 *
            (2 * p1.y +
              (-p0.y + p2.y) * t +
              (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
              (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);

          if (samples.length > 0) {
            const prev = samples[samples.length - 1];
            arcLen += Math.hypot(x - prev.x, y - prev.y);
          }
          samples.push({ x, y, nx: 1, ny: 0, s: arcLen });
        }
      }
      const lastNode = nodes[nodes.length - 1];
      if (samples.length > 0) {
        const prev = samples[samples.length - 1];
        arcLen += Math.hypot(lastNode.x - prev.x, lastNode.y - prev.y);
      }
      samples.push({ x: lastNode.x, y: lastNode.y, nx: 1, ny: 0, s: arcLen });

      for (let i = 0; i < samples.length; i++) {
        const a = samples[Math.max(0, i - 1)];
        const b = samples[Math.min(samples.length - 1, i + 1)];
        const tx = b.x - a.x;
        const ty = b.y - a.y;
        const len = Math.max(0.001, Math.hypot(tx, ty));
        samples[i].nx = -ty / len;
        samples[i].ny = tx / len;
      }

      // 1) Faint soft shadow
      ctx.save();
      ctx.beginPath();
      samples.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x + 1.5, p.y + 2);
        else ctx.lineTo(p.x + 1.5, p.y + 2);
      });
      ctx.strokeStyle = "rgba(0, 0, 0, 0.28)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();

      // 2) Solid thin rope core
      ctx.beginPath();
      samples.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = "rgba(150, 135, 114, 0.62)";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();

      // 3) Tightly packed diagonal twisted plies
      const twistStep = 5.5;
      ctx.lineCap = "round";
      for (let i = 1; i < samples.length - 1; i++) {
        const p = samples[i];
        const prevP = samples[i - 1];
        if (Math.floor(p.s / twistStep) !== Math.floor(prevP.s / twistStep)) {
          const tx = p.ny;
          const ty = -p.nx;
          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * 1.1 - tx * 1.6, p.y - p.ny * 1.1 - ty * 1.6);
          ctx.lineTo(p.x + p.nx * 1.1 + tx * 1.6, p.y + p.ny * 1.1 + ty * 1.6);
          ctx.strokeStyle = "rgba(218, 204, 184, 0.48)";
          ctx.lineWidth = 1.05;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p.x - p.nx * 1.1 + tx * 0.9, p.y - p.ny * 1.1 + ty * 0.9);
          ctx.lineTo(p.x + p.nx * 1.1 + tx * 3.2, p.y + p.ny * 1.1 + ty * 3.2);
          ctx.strokeStyle = "rgba(48, 38, 28, 0.5)";
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // 4) Subtle tiny knot at navbar
      ctx.save();
      ctx.fillStyle = "rgba(156, 140, 118, 0.72)";
      ctx.strokeStyle = "rgba(40, 32, 24, 0.65)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY + 1.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 5) Rope tied/wrapped tightly around the TOP horizontal bar of center letter
      const end = nodes[nodes.length - 1];
      const prev = nodes[nodes.length - 2];
      const ropeAngle = Math.atan2(end.x - prev.x, Math.max(4, end.y - prev.y));
      const tiltRad = Math.max(-0.38, Math.min(0.38, -ropeAngle * 0.75));

      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(tiltRad);

      const coils = [-2.2, 0, 2.2];
      coils.forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx - 1.1, -1.5);
        ctx.lineTo(cx + 1.3, 4.8);
        ctx.strokeStyle = "rgba(35, 25, 18, 0.48)";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - 1.2, -1.8);
        ctx.lineTo(cx + 1.1, 4.4);
        ctx.strokeStyle = "rgba(176, 160, 136, 0.92)";
        ctx.lineWidth = 1.9;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - 0.9, -1.2);
        ctx.lineTo(cx + 0.7, 3.2);
        ctx.strokeStyle = "rgba(226, 214, 194, 0.65)";
        ctx.lineWidth = 0.85;
        ctx.stroke();
      });

      ctx.beginPath();
      ctx.moveTo(2.4, 2.2);
      ctx.quadraticCurveTo(4.6, 3.4, 5.2, 5.6);
      ctx.strokeStyle = "rgba(162, 146, 122, 0.82)";
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.restore();

      // Drive text position & swing rotation directly from rope physics
      if (badgeRef.current) {
        const dx = end.x - (rect.left + rect.width / 2);
        const dy = end.y - (rect.top + rect.height / 2 - 14);
        const deg = (tiltRad * 180) / Math.PI;
        badgeRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("resize", resizeRope);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-[320px] w-[320px] items-center justify-center sm:h-[430px] sm:w-[430px] lg:h-[500px] lg:w-[500px]"
    >
      {/* Seamless Continuous Moonlight Glow */}
      <div
        className="pointer-events-none absolute inset-[-22%] rounded-full blur-2xl transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${offset.x * -14}px, ${offset.y * -14}px, 0)`,
          background:
            "radial-gradient(circle, rgba(235, 242, 255, 0.34) 0%, rgba(220, 232, 255, 0.24) 24%, rgba(196, 216, 255, 0.13) 40%, rgba(165, 195, 250, 0.055) 55%, rgba(130, 165, 235, 0.015) 68%, rgba(130, 165, 235, 0) 78%)",
        }}
      />

      {/* Soft Dusty Luminous Full Moon */}
      <div
        className="relative flex h-[54%] w-[54%] items-center justify-center overflow-hidden rounded-full shadow-[0_0_55px_rgba(235,242,255,0.48),0_0_120px_rgba(200,220,255,0.24)] transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${offset.x * -18}px, ${offset.y * -18}px, 0)`,
        }}
      >
        <canvas
          ref={moonCanvasRef}
          aria-label="Soft dusty glowing Full Moon"
          className="h-full w-full scale-[1.03] rounded-full blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 32%, rgba(255,255,255,0.32) 0%, rgba(235,242,255,0.12) 55%, rgba(165,190,235,0.18) 100%)",
          }}
        />
      </div>

      {/* Thin, Realistic Soft Dark Twilight Wispy Clouds */}
      {/* Upper-left twilight cloud wisp */}
      <div
        className="pointer-events-none absolute top-[17%] left-[8%] transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${offset.x * 16}px, ${offset.y * 12}px, 0)`,
        }}
      >
        <div
          className="h-7 w-48 rounded-full blur-md sm:h-9 sm:w-68"
          style={{
            background:
              "radial-gradient(ellipse at 45% 50%, rgba(10, 18, 40, 0.72) 0%, rgba(16, 28, 58, 0.42) 48%, transparent 78%)",
          }}
        />
        <div
          className="-mt-4 ml-10 h-4 w-36 rounded-full blur-sm sm:w-52"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(135, 158, 200, 0.28) 0%, rgba(20, 34, 68, 0.35) 55%, transparent 82%)",
          }}
        />
      </div>

      {/* Mid-right dark stratus veil drifting across Moon's lower-right */}
      <div
        className="pointer-events-none absolute top-[55%] right-[2%] transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${offset.x * 24}px, ${offset.y * 16}px, 0)`,
        }}
      >
        <div
          className="h-7 w-52 rounded-full blur-md sm:h-9 sm:w-76"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(7, 13, 30, 0.82) 0%, rgba(12, 22, 48, 0.48) 48%, transparent 78%)",
          }}
        />
        <div
          className="-mt-5 -ml-6 h-4 w-44 rounded-full blur-sm sm:w-64"
          style={{
            background:
              "radial-gradient(ellipse at 45% 50%, rgba(18, 30, 60, 0.62) 0%, rgba(110, 134, 180, 0.22) 55%, transparent 82%)",
          }}
        />
      </div>

      {/* Lower-left dark misty cloud streak */}
      <div
        className="pointer-events-none absolute bottom-[16%] left-[8%] transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${offset.x * 20}px, ${offset.y * 14}px, 0)`,
        }}
      >
        <div
          className="h-6 w-44 rounded-full blur-md sm:h-8 sm:w-64"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(8, 15, 34, 0.78) 0%, rgba(14, 26, 54, 0.44) 50%, transparent 78%)",
          }}
        />
        <div
          className="-mt-3.5 ml-12 h-3.5 w-32 rounded-full blur-sm sm:w-48"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(125, 148, 192, 0.24) 0%, rgba(14, 26, 52, 0.48) 55%, transparent 80%)",
          }}
        />
      </div>

      {/* Hanging Coral-Red Badge Driven by Verlet Rope Physics */}
      <div
        ref={badgeRef}
        className="pointer-events-auto absolute inset-0 z-10 flex cursor-grab items-center justify-center select-none active:cursor-grabbing"
      >
        <span
          className={`whitespace-nowrap font-[family-name:var(--font-space-grotesk)] font-bold text-[#ff4d5a] drop-shadow-[0_6px_22px_rgba(255,77,90,0.45)] ${
            (badgeText || "").length > 12
              ? "text-xl tracking-[0.15em] sm:text-3xl sm:tracking-[0.18em] lg:text-[36px]"
              : "text-2xl tracking-[0.28em] sm:text-4xl lg:text-[42px]"
          }`}
        >
          {badgeText || "SOFTWARE ENGINEER"}
        </span>
      </div>

      {/* Full-viewport Braided Rope Canvas (never clips when stretched across screen) */}
      <canvas
        ref={ropeCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20"
      />
    </div>
  );
}
