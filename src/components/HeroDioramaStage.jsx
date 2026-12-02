import React, { useEffect, useRef, useState } from 'react';

/**
 * 衍川首屏高精密可交互建筑星盘与四水归川物理装置
 *
 * 几何标定基于 /art/hero-diorama-alpha.webp (776 × 671) 实测归一化坐标：
 * - 中心水晶球：(0.487, 0.382)，半径 r = 0.081 * W
 * - 顶部星盘天窗：(0.487, 0.106)
 * - 中央环形水道中心：(0.488, 0.486)，半轴 rx = 0.203 * W, ry = 0.132 * H
 * - 四条石拱水渠精确中心线：
 *   NW 汇入：(0.106, 0.198) -> (0.334, 0.366)
 *   NE 汇入：(0.892, 0.200) -> (0.654, 0.368)
 *   SW 流出：(0.322, 0.608) -> (0.068, 0.808)
 *   SE 流出：(0.656, 0.608) -> (0.932, 0.808)
 */

const CHANNELS = [
  // NW 汇入 -> 沿左前环弧 -> SW 流出
  {
    type: 'left-flow',
    color: 'cerulean',
    waypoints: [
      [0.106, 0.198],
      [0.22, 0.282],
      [0.334, 0.366],
      [0.296, 0.435],
      [0.285, 0.492],
      [0.322, 0.608],
      [0.195, 0.708],
      [0.068, 0.808],
    ],
  },
  // NE 汇入 -> 沿右前环弧 -> SE 流出
  {
    type: 'right-flow',
    color: 'brass',
    waypoints: [
      [0.892, 0.200],
      [0.773, 0.284],
      [0.654, 0.368],
      [0.686, 0.435],
      [0.691, 0.492],
      [0.656, 0.608],
      [0.794, 0.708],
      [0.932, 0.808],
    ],
  },
  // 中央前侧环道交汇流（左环 -> 前环中心 -> 右环 -> SE）
  {
    type: 'front-bridge',
    color: 'cerulean',
    waypoints: [
      [0.106, 0.198],
      [0.334, 0.366],
      [0.288, 0.495],
      [0.355, 0.585],
      [0.488, 0.618],
      [0.620, 0.585],
      [0.656, 0.608],
      [0.932, 0.808],
    ],
  },
];

// Catmull-Rom 样条平滑采样，使滚珠在石渠与环形水道转弯处丝滑过渡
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

// 3D 空间点旋转投影（用于水晶球外圈真实 3D 遮挡星盘环）
function project3D(x, y, z, rx, ry, rz) {
  // 绕 Z 轴
  let x1 = x * Math.cos(rz) - y * Math.sin(rz);
  let y1 = x * Math.sin(rz) + y * Math.cos(rz);
  let z1 = z;
  // 绕 X 轴
  let y2 = y1 * Math.cos(rx) - z1 * Math.sin(rx);
  let z2 = y1 * Math.sin(rx) + z1 * Math.cos(rx);
  let x2 = x1;
  // 绕 Y 轴
  let x3 = x2 * Math.cos(ry) + z2 * Math.sin(ry);
  let z3 = -x2 * Math.sin(ry) + z2 * Math.cos(ry);
  return { x: x3, y: y2, z: z3 };
}

export default function HeroDioramaStage({ scrollProgressRef, onExploreClick }) {
  const outerRef = useRef(null);
  const tiltRef = useRef(null);
  const shadowRef = useRef(null);
  const canvasRef = useRef(null);
  const tooltipRef = useRef(null);

  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const outer = outerRef.current;
    const tiltEl = tiltRef.current;
    const shadowEl = shadowRef.current;
    const canvas = canvasRef.current;
    const tooltip = tooltipRef.current;
    if (!outer || !tiltEl || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let cw = 0;
    let ch = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let isVisible = true;

    // 弹簧阻尼物理状态
    const phys = {
      nx: 0, // 归一化鼠标 [-0.5, 0.5]
      ny: 0,
      rotX: 0,
      rotY: 0,
      velX: 0,
      velY: 0,
      spinBoost: 0,
      dragSpin: 0,
      isDown: false,
      movedPx: 0,
      lastX: 0,
      lastY: 0,
      tipX: -999,
      tipY: -999,
      tipTargetX: -999,
      tipTargetY: -999,
    };

    // 沿水渠滚动的立体微球队列
    const marbles = [
      { ch: 0, t: 0.08, speed: 0.00145, radius: 4.4, kind: 'cerulean' },
      { ch: 0, t: 0.56, speed: 0.00145, radius: 3.8, kind: 'brass' },
      { ch: 1, t: 0.24, speed: 0.00138, radius: 4.4, kind: 'brass' },
      { ch: 1, t: 0.74, speed: 0.00138, radius: 3.8, kind: 'cerulean' },
      { ch: 2, t: 0.41, speed: 0.00118, radius: 4.0, kind: 'cerulean' },
    ];

    // 从中心水晶球向顶部天窗升腾的微光粒子
    const motes = Array.from({ length: 11 }, (_, i) => ({
      progress: i / 11,
      speed: 0.0022 + (i % 3) * 0.0006,
      phase: i * 1.3,
      size: 1.4 + (i % 3) * 0.6,
    }));

    // 点击能量涟漪
    const ripples = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cw = Math.max(1, Math.floor(rect.width));
      ch = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      const rect = outer.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      phys.nx = Math.max(-0.5, Math.min(0.5, lx / Math.max(1, rect.width) - 0.5));
      phys.ny = Math.max(-0.5, Math.min(0.5, ly / Math.max(1, rect.height) - 0.5));
      phys.tipTargetX = lx;
      phys.tipTargetY = ly;

      if (phys.isDown) {
        const dx = e.clientX - phys.lastX;
        const dy = e.clientY - phys.lastY;
        phys.movedPx += Math.hypot(dx, dy);
        phys.dragSpin += dx * 0.014;
        phys.spinBoost = Math.min(2.6, phys.spinBoost + Math.abs(dx) * 0.008);
        phys.velY += dx * 0.045;
        phys.velX -= dy * 0.045;
        phys.lastX = e.clientX;
        phys.lastY = e.clientY;
      }
    };

    const onPointerDown = (e) => {
      phys.isDown = true;
      phys.movedPx = 0;
      phys.lastX = e.clientX;
      phys.lastY = e.clientY;
      setDragging(true);
    };

    const onPointerUp = () => {
      if (!phys.isDown) return;
      const wasClick = phys.movedPx < 6;
      phys.isDown = false;
      setDragging(false);

      if (wasClick) {
        // 触发水晶球谐振冲击波 + 星盘加速脉冲
        ripples.push({ r: 0.02, alpha: 0.72 });
        phys.spinBoost = Math.min(2.4, phys.spinBoost + 1.35);
        if (onExploreClick) onExploreClick();
      }
    };

    const onPointerEnter = () => {
      setHovered(true);
    };

    const onPointerLeave = () => {
      phys.nx = 0;
      phys.ny = 0;
      phys.isDown = false;
      setHovered(false);
      setDragging(false);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    outer.addEventListener('pointerenter', onPointerEnter, { passive: true });
    outer.addEventListener('pointermove', onPointerMove, { passive: true });
    outer.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    outer.addEventListener('pointerleave', onPointerLeave);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(outer);

    let time = 0;

    const drawStreamRibbon = (waypoints, phase, colorKind) => {
      ctx.save();
      ctx.beginPath();
      const steps = 44;
      for (let s = 0; s <= steps; s++) {
        const [u, v] = sampleCatmullRom(waypoints, s / steps);
        const x = u * cw;
        const y = v * ch;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        colorKind === 'cerulean' ? 'rgba(42, 103, 156, 0.22)' : 'rgba(182, 134, 76, 0.22)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([8, 14]);
      ctx.lineDashOffset = -phase * 48;
      ctx.stroke();
      ctx.restore();
    };

    const drawMarble = (x, y, r, kind, fadeAlpha) => {
      ctx.save();
      ctx.globalAlpha = fadeAlpha;

      // 石槽底部接触柔和投影
      ctx.beginPath();
      ctx.ellipse(x + 1.2, y + r * 0.85, r * 1.05, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(30, 32, 40, 0.26)';
      ctx.fill();

      // 微球外圈微弱辉光
      ctx.beginPath();
      ctx.arc(x, y, r * 1.9, 0, Math.PI * 2);
      ctx.fillStyle =
        kind === 'cerulean' ? 'rgba(56, 132, 196, 0.14)' : 'rgba(212, 158, 92, 0.15)';
      ctx.fill();

      // 立体高光球体
      const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.38, r * 0.12, x, y, r);
      if (kind === 'cerulean') {
        grad.addColorStop(0, '#E0F2FE');
        grad.addColorStop(0.42, '#3B82B6');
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

    const tick = () => {
      if (!isVisible) {
        if (!prefersReduced) rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, cw, ch);

      const sp = scrollProgressRef?.current || 0;

      // 1. 弹簧阻尼计算 3D 舞台倾角与滚动推进缩放
      const targetRotY = phys.nx * 13;
      const targetRotX = -phys.ny * 10 + sp * 4;
      phys.velY = (phys.velY + (targetRotY - phys.rotY) * 0.075) * 0.82;
      phys.velX = (phys.velX + (targetRotX - phys.rotX) * 0.075) * 0.82;
      phys.rotY += phys.velY;
      phys.rotX += phys.velX;
      phys.spinBoost *= 0.965;

      // 光标跟随胶囊阻尼平滑
      if (phys.tipX < -500) {
        phys.tipX = phys.tipTargetX;
        phys.tipY = phys.tipTargetY;
      } else {
        phys.tipX += (phys.tipTargetX - phys.tipX) * 0.18;
        phys.tipY += (phys.tipTargetY - phys.tipY) * 0.18;
      }
      if (tooltip) {
        tooltip.style.transform = `translate3d(${(phys.tipX - 68).toFixed(1)}px, ${(phys.tipY - 46).toFixed(1)}px, 0)`;
      }

      if (!prefersReduced) {
        const scale = 1 + sp * 0.065;
        const liftY = -sp * 22;
        const exitBlur = sp > 0.72 ? (sp - 0.72) * 14 : 0;
        tiltEl.style.transform = `perspective(1200px) translate3d(0, ${liftY.toFixed(1)}px, 0) rotateX(${phys.rotX.toFixed(2)}deg) rotateY(${phys.rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        tiltEl.style.filter = exitBlur > 0.05 ? `blur(${exitBlur.toFixed(2)}px)` : 'none';

        if (shadowEl) {
          shadowEl.style.transform = `translate3d(${(-phys.rotY * 1.8).toFixed(1)}px, ${(18 + phys.rotX * 1.4).toFixed(1)}px, 0) scale(${(1 - sp * 0.05).toFixed(3)})`;
        }
      }

      const speedMult = 1 + sp * 1.8 + phys.spinBoost;

      // 2. 绘制四水归川水渠流光丝带
      CHANNELS.forEach((chItem, idx) => {
        drawStreamRibbon(chItem.waypoints, time * 0.6 + idx * 0.3, chItem.color);
      });

      // 3. 中心水晶球内部柔和光学焦散折射（严格裁剪在球体半径内）
      const orbX = 0.487 * cw;
      const orbY = 0.382 * ch;
      const orbR = 0.08 * cw;

      ctx.save();
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.clip();

      const causticX = orbX + Math.cos(time * 0.9 + phys.dragSpin) * orbR * 0.34;
      const causticY = orbY + Math.sin(time * 0.7) * orbR * 0.26;
      const caustic = ctx.createRadialGradient(causticX, causticY, 1, orbX, orbY, orbR);
      caustic.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
      caustic.addColorStop(0.5, 'rgba(56, 189, 248, 0.09)');
      caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = caustic;
      ctx.fillRect(orbX - orbR, orbY - orbR, orbR * 2, orbR * 2);
      ctx.restore();

      // 4. 真实 3D 遮挡精密星盘陀螺环（z > 0 前景实绘，z < 0 球后大幅衰减）
      const gimbals = [
        {
          r: orbR * 1.34,
          rx: 1.12 + Math.sin(time * 0.4) * 0.12,
          ry: time * 0.45 + phys.dragSpin + sp * 1.8,
          rz: -0.26,
          rgb: '42, 103, 156',
        },
        {
          r: orbR * 1.16,
          rx: 0.78,
          ry: -time * 0.62 - phys.dragSpin * 0.8 - sp * 1.4,
          rz: 0.42,
          rgb: '168, 118, 62',
        },
      ];

      gimbals.forEach((g, gIdx) => {
        const segs = 72;
        for (let s = 0; s < segs; s++) {
          const a0 = (s / segs) * Math.PI * 2;
          const a1 = ((s + 1) / segs) * Math.PI * 2;
          const p0 = project3D(Math.cos(a0) * g.r, Math.sin(a0) * g.r, 0, g.rx, g.ry, g.rz);
          const p1 = project3D(Math.cos(a1) * g.r, Math.sin(a1) * g.r, 0, g.rx, g.ry, g.rz);

          // 球体后方片段几乎隐去，制造真实穿插感
          const inFront = (p0.z + p1.z) * 0.5 >= 0;
          const alpha = inFront ? 0.44 : 0.06;

          ctx.beginPath();
          ctx.moveTo(orbX + p0.x, orbY + p0.y);
          ctx.lineTo(orbX + p1.x, orbY + p1.y);
          ctx.strokeStyle = `rgba(${g.rgb}, ${alpha})`;
          ctx.lineWidth = inFront ? 1.15 : 0.7;
          ctx.stroke();

          // 前半圈精密刻度点
          if (inFront && s % 9 === 0) {
            ctx.beginPath();
            ctx.arc(orbX + p0.x, orbY + p0.y, gIdx === 0 ? 1.7 : 1.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${g.rgb}, 0.72)`;
            ctx.fill();
          }
        }
      });

      // 5. 从水晶球向顶部黄铜天窗 (0.487, 0.106) 缓缓升腾的微光粒子
      const topOculusY = 0.106 * ch;
      motes.forEach((m) => {
        if (!prefersReduced) {
          m.progress = (m.progress + m.speed * speedMult) % 1;
        }
        const py = orbY - orbR * 0.7 - m.progress * (orbY - orbR * 0.7 - topOculusY + 16);
        const sway = Math.sin(time * 1.8 + m.phase + m.progress * 5) * (5 * (1 - m.progress * 0.4));
        const px = orbX + sway;
        const alpha = Math.sin(m.progress * Math.PI) * 0.62;

        ctx.beginPath();
        ctx.arc(px, py, m.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 132, 196, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      // 6. 水渠立体滚珠更新与绘制（进出端平滑渐显渐隐）
      const scaleFactor = cw / 640;
      marbles.forEach((mb) => {
        if (!prefersReduced) {
          mb.t = (mb.t + mb.speed * speedMult) % 1;
        }
        const [u, v] = sampleCatmullRom(CHANNELS[mb.ch].waypoints, mb.t);
        const edgeFade = Math.min(1, mb.t * 9, (1 - mb.t) * 9);
        drawMarble(u * cw, v * ch, mb.radius * scaleFactor, mb.kind, edgeFade);
      });

      // 7. 点击谐振冲击波绘制
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 0.011;
        rp.alpha *= 0.95;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          0.488 * cw,
          0.486 * ch,
          rp.r * cw,
          rp.r * ch * 0.65,
          0,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = `rgba(42, 103, 156, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
        if (rp.alpha < 0.02) ripples.splice(i, 1);
      }

      if (!prefersReduced) {
        time += 0.016 * (1 + phys.spinBoost * 0.35);
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      outer.removeEventListener('pointerenter', onPointerEnter);
      outer.removeEventListener('pointermove', onPointerMove);
      outer.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      outer.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [onExploreClick]);

  return (
    <div
      ref={outerRef}
      onMouseEnter={() => setHovered(true)}
      className={`relative w-full py-2 flex items-center justify-center select-none optical-stage-enter ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      role="button"
      tabIndex={0}
      aria-label="拖动旋转星盘或点击探索衍川产品矩阵"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onExploreClick) onExploreClick();
        }
      }}
    >
      {/* 建筑底座动态反相悬浮柔影 */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute w-[68%] h-[38%] bottom-[8%] rounded-full blur-2xl opacity-60 will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(46, 46, 56, 0.14) 0%, rgba(46, 46, 56, 0) 72%)',
        }}
      />

      {/* 776:671 严格等比同步 3D 透视舞台（保证水渠坐标与底图 100% 严丝合缝） */}
      <div
        ref={tiltRef}
        className="relative w-full max-w-[650px] aspect-[776/671] will-change-[transform,filter]"
        style={{ transformStyle: 'preserve-3d' }}
      >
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

      {/* 阻尼平滑跟随光标的 World Labs 悬浮提示胶囊 */}
      <div
        ref={tooltipRef}
        className={`hidden lg:flex pointer-events-none absolute top-0 left-0 z-20 items-center px-3 py-1.5 rounded-md bg-ink text-alabaster text-[11px] font-sans tracking-[0.12em] uppercase shadow-md transition-opacity duration-200 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-999px, -999px, 0)' }}
      >
        <span>{dragging ? '旋转星盘 · ORBITING' : '拖动或点击探索'}</span>
        <span
          className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-ink rotate-45"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
