import React, { useEffect, useRef, useState } from 'react';

/**
 * 衍川首屏「四水归川 · 星盘中枢」无缝闭环永动装置
 *
 * 所有运动严格锁相于单一周期函数 phase ∈ [0, 1)（周期 LOOP_SECONDS = 7.6s），满足 f(0) === f(1)：
 * - 阶段 I   [0.00 → 0.34] 双川汇入：左上（群青）与右上（黄铜）双球同步沿石渠汇入中央环槽
 * - 阶段 II  [0.34 → 0.52] 环槽合流：双球沿左右前环弧对称滑行，于正前中轴 (0.488, 0.616) 交汇合一
 * - 阶段 III [0.48 → 0.68] 聚能点亮：合流光束沿塔身中轴垂直升入中心水晶球 (0.487, 0.382)，球心呼吸点亮、星轨平稳旋进、环槽扩散涟漪并由顶部天窗 (0.487, 0.106) 释出微光
 * - 阶段 IV  [0.62 → 1.00] 衍化分流：新生的双球由中央环槽对称分流进入左下与右下水渠平稳滑出，与下一周期无缝衔接
 */

const LOOP_SECONDS = 7.6;

// 阶段 I + II 左路：西北水渠入口 -> 环槽左翼 -> 正前中轴交汇点
const PATH_IN_LEFT = [
  [0.106, 0.198],
  [0.220, 0.282],
  [0.334, 0.366],
  [0.292, 0.440],
  [0.288, 0.512],
  [0.362, 0.588],
  [0.488, 0.616],
];

// 阶段 I + II 右路：东北水渠入口 -> 环槽右翼 -> 正前中轴交汇点
const PATH_IN_RIGHT = [
  [0.892, 0.200],
  [0.773, 0.284],
  [0.654, 0.368],
  [0.686, 0.440],
  [0.690, 0.512],
  [0.614, 0.588],
  [0.488, 0.616],
];

// 阶段 IV 左下分流：正前中轴 -> 左南交汇口 -> 西南水渠出口
const PATH_OUT_LEFT = [
  [0.488, 0.616],
  [0.395, 0.608],
  [0.322, 0.608],
  [0.205, 0.702],
  [0.068, 0.808],
];

// 阶段 IV 右下分流：正前中轴 -> 右南交汇口 -> 东南水渠出口
const PATH_OUT_RIGHT = [
  [0.488, 0.616],
  [0.580, 0.608],
  [0.656, 0.608],
  [0.785, 0.702],
  [0.932, 0.808],
];

function sampleCatmullRom(pts, t) {
  const n = pts.length - 1;
  const scaled = Math.max(0, Math.min(0.9999, t)) * n;
  const i = Math.floor(scaled);
  const f = scaled - i;

  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];

  const f2 = f * f;
  const f3 = f2 * f;

  const u =
    0.5 *
    (2 * p1[0] +
      (-p0[0] + p2[0]) * f +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 +
      (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
  const v =
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * f +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);

  return [u, v];
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

function easeOutCubic(t) {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function smoothWindow(p, start, end, feather = 0.06) {
  if (p <= start || p >= end) return 0;
  const fadeIn = clamp01((p - start) / feather);
  const fadeOut = clamp01((end - p) / feather);
  const sIn = fadeIn * fadeIn * (3 - 2 * fadeIn);
  const sOut = fadeOut * fadeOut * (3 - 2 * fadeOut);
  return sIn * sOut;
}

export default function HeroDioramaStage({ onExploreClick }) {
  const outerRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);
  const onExploreRef = useRef(onExploreClick);
  const [hovered, setHovered] = useState(false);

  onExploreRef.current = onExploreClick;

  useEffect(() => {
    const outer = outerRef.current;
    const canvas = canvasRef.current;
    const tooltip = tooltipRef.current;
    if (!outer || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let cw = 0;
    let ch = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let isVisible = true;

    const pointer = {
      tipX: -999,
      tipY: -999,
      targetX: -999,
      targetY: -999,
      boost: 0,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cw = Math.max(1, Math.floor(rect.width));
      ch = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerEnter = () => setHovered(true);
    const onPointerLeave = () => setHovered(false);

    const onPointerMove = (e) => {
      const rect = outer.getBoundingClientRect();
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
    };

    const onClick = () => {
      pointer.boost = 0.85;
      if (onExploreRef.current) onExploreRef.current();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    outer.addEventListener('pointerenter', onPointerEnter, { passive: true });
    outer.addEventListener('pointerleave', onPointerLeave, { passive: true });
    outer.addEventListener('pointermove', onPointerMove, { passive: true });
    outer.addEventListener('click', onClick);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(outer);

    let lastNow = performance.now();
    let cyclePos = 0.08; // 初始即处于双球优雅滑入状态

    const drawTrail = (pts, headT, tailSpan, kind, alpha) => {
      if (alpha <= 0.01 || headT <= 0.005) return;
      const startT = Math.max(0, headT - tailSpan);
      const segs = 16;
      for (let i = 0; i < segs; i++) {
        const t0 = startT + ((headT - startT) * i) / segs;
        const t1 = startT + ((headT - startT) * (i + 1)) / segs;
        const [u0, v0] = sampleCatmullRom(pts, t0);
        const [u1, v1] = sampleCatmullRom(pts, t1);
        const w = (i + 1) / segs;
        const a = w * w * 0.34 * alpha;

        ctx.beginPath();
        ctx.moveTo(u0 * cw, v0 * ch);
        ctx.lineTo(u1 * cw, v1 * ch);
        ctx.strokeStyle =
          kind === 'cerulean'
            ? `rgba(42, 103, 156, ${a.toFixed(3)})`
            : `rgba(184, 130, 68, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.2 + w * 1.8;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    const drawMarble = (x, y, r, kind, alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 石槽接触柔影
      ctx.beginPath();
      ctx.ellipse(x + 1, y + r * 0.82, r * 1.04, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 32, 40, 0.24)';
      ctx.fill();

      // 外层柔和光晕
      ctx.beginPath();
      ctx.arc(x, y, r * 1.85, 0, Math.PI * 2);
      ctx.fillStyle =
        kind === 'cerulean' ? 'rgba(56, 132, 196, 0.14)' : 'rgba(212, 158, 92, 0.15)';
      ctx.fill();

      // 立体高光球体
      const grad = ctx.createRadialGradient(x - r * 0.34, y - r * 0.36, r * 0.12, x, y, r);
      if (kind === 'cerulean') {
        grad.addColorStop(0, '#E0F2FE');
        grad.addColorStop(0.45, '#3B82B6');
        grad.addColorStop(1, '#1B3F60');
      } else {
        grad.addColorStop(0, '#FEF3C7');
        grad.addColorStop(0.45, '#C89352');
        grad.addColorStop(1, '#6B4421');
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.restore();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      if (!isVisible) {
        if (!prefersReduced) rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, cw, ch);

      pointer.boost *= Math.pow(0.25, dt);
      if (!prefersReduced) {
        cyclePos = (cyclePos + (dt / LOOP_SECONDS) * (1 + pointer.boost * 0.9)) % 1;
      }

      // 悬浮提示胶囊平滑跟随
      if (pointer.tipX < -500) {
        pointer.tipX = pointer.targetX;
        pointer.tipY = pointer.targetY;
      } else {
        const lf = 1 - Math.pow(0.0015, dt);
        pointer.tipX += (pointer.targetX - pointer.tipX) * lf;
        pointer.tipY += (pointer.targetY - pointer.tipY) * lf;
      }
      if (tooltip) {
        tooltip.style.transform = `translate3d(${(pointer.tipX - 58).toFixed(1)}px, ${(pointer.tipY - 46).toFixed(1)}px, 0)`;
      }

      const p = cyclePos; // 严格 [0, 1) 闭环相位
      const sf = cw / 640;

      const orbX = 0.487 * cw;
      const orbY = 0.382 * ch;
      const orbR = 0.08 * cw;
      const meetX = 0.488 * cw;
      const meetY = 0.616 * ch;
      const oculusY = 0.106 * ch;

      // ========== 1. 锁相星轨（每周期严格旋转 1 整周 2π，f(0) === f(1) 零跳变） ==========
      const fullTurn = p * Math.PI * 2;
      // 在阶段 III 水晶球充能时叠加一个平滑闭环谐波微加速（首尾导数均为 0）
      const corePulse = Math.exp(-Math.pow((p - 0.58) / 0.11, 2));

      const rings = [
        { rx: orbR * 1.48, ry: orbR * 0.54, rot: -0.26, dir: 1, offset: 0.4, kind: 'cerulean' },
        { rx: orbR * 1.22, ry: orbR * 0.44, rot: 0.32, dir: -1, offset: 2.5, kind: 'brass' },
      ];

      rings.forEach((ring, idx) => {
        ctx.save();
        ctx.translate(orbX, orbY);
        ctx.rotate(ring.rot);

        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        const ringAlpha = 0.13 + corePulse * 0.14;
        ctx.strokeStyle =
          idx === 0
            ? `rgba(42, 103, 156, ${ringAlpha.toFixed(3)})`
            : `rgba(168, 118, 62, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1 + corePulse * 0.35;
        ctx.stroke();

        const ang = ring.dir * fullTurn + ring.offset;
        const sx = Math.cos(ang) * ring.rx;
        const sy = Math.sin(ang) * ring.ry;
        const depthAlpha = 0.36 + 0.64 * (0.5 + 0.5 * Math.sin(ang));
        drawMarble(sx, sy, 3.2 * sf, ring.kind, depthAlpha);

        ctx.restore();
      });

      // ========== 2. 阶段 I & II [0.00 → 0.50]：双川同步汇入 → 中央前环槽合流 ==========
      if (p < 0.52) {
        const inProgress = easeInOutSine(p / 0.48);
        const inAlpha = smoothWindow(p, 0.0, 0.51, 0.06);

        drawTrail(PATH_IN_LEFT, inProgress, 0.14, 'cerulean', inAlpha);
        drawTrail(PATH_IN_RIGHT, inProgress, 0.14, 'brass', inAlpha);

        const [lu, lv] = sampleCatmullRom(PATH_IN_LEFT, inProgress);
        const [ru, rv] = sampleCatmullRom(PATH_IN_RIGHT, inProgress);

        drawMarble(lu * cw, lv * ch, 4.5 * sf, 'cerulean', inAlpha);
        drawMarble(ru * cw, rv * ch, 4.5 * sf, 'brass', inAlpha);
      }

      // 正前交汇点合流柔光 [0.43 → 0.56]
      const mergeGlow = smoothWindow(p, 0.43, 0.56, 0.045);
      if (mergeGlow > 0.01) {
        const mg = ctx.createRadialGradient(meetX, meetY, 1, meetX, meetY, 18 * sf);
        mg.addColorStop(0, `rgba(224, 242, 254, ${(0.75 * mergeGlow).toFixed(3)})`);
        mg.addColorStop(0.5, `rgba(56, 132, 196, ${(0.32 * mergeGlow).toFixed(3)})`);
        mg.addColorStop(1, 'rgba(56, 132, 196, 0)');
        ctx.beginPath();
        ctx.arc(meetX, meetY, 18 * sf, 0, Math.PI * 2);
        ctx.fillStyle = mg;
        ctx.fill();
      }

      // ========== 3. 阶段 III [0.46 → 0.68]：中轴能量升腾 → 水晶球点亮 → 天窗释光 ==========
      if (p > 0.45 && p < 0.64) {
        const riseT = easeOutCubic((p - 0.45) / 0.14);
        const riseAlpha = smoothWindow(p, 0.45, 0.62, 0.04);
        const beamHeadY = meetY - riseT * (meetY - orbY);
        const beamTailY = Math.min(meetY, beamHeadY + 46 * sf);

        const beamGrad = ctx.createLinearGradient(orbX, beamTailY, orbX, beamHeadY);
        beamGrad.addColorStop(0, 'rgba(56, 132, 196, 0)');
        beamGrad.addColorStop(1, `rgba(96, 165, 250, ${(0.55 * riseAlpha).toFixed(3)})`);

        ctx.beginPath();
        ctx.moveTo(orbX, beamTailY);
        ctx.lineTo(orbX, beamHeadY);
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = 2.4 * sf;
        ctx.lineCap = 'round';
        ctx.stroke();

        drawMarble(orbX, beamHeadY, 3.8 * sf, 'cerulean', riseAlpha);
      }

      // 水晶球内部柔和周期呼吸 + 充能高光放大（严格锁相）
      ctx.save();
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.clip();

      const gx = orbX + Math.cos(fullTurn) * orbR * 0.25;
      const gy = orbY + Math.sin(fullTurn) * orbR * 0.2;
      const baseGlow = 0.18 + corePulse * 0.38;
      const orbGrad = ctx.createRadialGradient(gx, gy, 1, orbX, orbY, orbR);
      orbGrad.addColorStop(0, `rgba(224, 242, 254, ${baseGlow.toFixed(3)})`);
      orbGrad.addColorStop(0.55, `rgba(56, 189, 248, ${(baseGlow * 0.35).toFixed(3)})`);
      orbGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = orbGrad;
      ctx.fillRect(orbX - orbR, orbY - orbR, orbR * 2, orbR * 2);
      ctx.restore();

      // 中央环槽谐振涟漪扩散 [0.54 → 0.76]
      if (p > 0.54 && p < 0.78) {
        const ripT = (p - 0.54) / 0.24;
        const ripAlpha = (1 - ripT) * smoothWindow(p, 0.54, 0.78, 0.04) * 0.38;
        const rx = (0.09 + ripT * 0.15) * cw;
        const ry = rx * 0.62;
        ctx.beginPath();
        ctx.ellipse(0.488 * cw, 0.486 * ch, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(42, 103, 156, ${ripAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // 顶部黄铜天窗微光升腾释出 [0.56 → 0.78]
      if (p > 0.56 && p < 0.78) {
        const upT = easeOutCubic((p - 0.56) / 0.22);
        const upAlpha = smoothWindow(p, 0.56, 0.78, 0.05);
        const startY = orbY - orbR * 0.85;
        const curY = startY - upT * (startY - oculusY + 12 * sf);
        drawMarble(orbX, curY, 3.0 * sf, 'brass', upAlpha * 0.85);
      }

      // ========== 4. 阶段 IV [0.58 → 1.00]：由中央环槽对称分流至西南/东南双水渠输出 ==========
      if (p > 0.56) {
        const outProgress = easeInOutSine((p - 0.56) / 0.42);
        const outAlpha = smoothWindow(p, 0.56, 0.995, 0.06);

        drawTrail(PATH_OUT_LEFT, outProgress, 0.16, 'brass', outAlpha);
        drawTrail(PATH_OUT_RIGHT, outProgress, 0.16, 'cerulean', outAlpha);

        const [olu, olv] = sampleCatmullRom(PATH_OUT_LEFT, outProgress);
        const [oru, orv] = sampleCatmullRom(PATH_OUT_RIGHT, outProgress);

        // 注意：汇聚后颜色互换衍化（左出黄铜成果、右出群青成果），强化中枢「转化/推理」的叙事感！
        drawMarble(olu * cw, olv * ch, 4.5 * sf, 'brass', outAlpha);
        drawMarble(oru * cw, orv * ch, 4.5 * sf, 'cerulean', outAlpha);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      outer.removeEventListener('pointerenter', onPointerEnter);
      outer.removeEventListener('pointerleave', onPointerLeave);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div
      ref={outerRef}
      className="relative w-full py-2 flex items-center justify-center cursor-pointer select-none hero-stage-enter"
      role="button"
      tabIndex={0}
      aria-label="点击探索衍川产品与工程代表作"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onExploreClick) onExploreClick();
        }
      }}
    >
      <div className="relative w-full max-w-[650px] aspect-[776/671]">
        <img
          src="/art/hero-diorama-alpha.webp"
          alt="衍川科技四水归川与星盘水晶球工程装置"
          draggable={false}
          className="w-full h-full object-contain block pointer-events-none select-none"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full"
          aria-hidden="true"
        />
      </div>

      <div
        ref={tooltipRef}
        className={`hidden lg:flex pointer-events-none absolute top-0 left-0 z-20 items-center px-3 py-1.5 rounded-md bg-ink text-alabaster text-[11px] font-sans tracking-[0.12em] uppercase shadow-md transition-opacity duration-150 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-999px, -999px, 0)' }}
      >
        <span>点击探索 · EXPLORE</span>
        <span
          className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-ink rotate-45"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
