import React, { useEffect, useRef, useState } from 'react';

/**
 * 1:1 复刻 World Labs 首屏可交互建筑沙盘装置
 * - 使用 100% 透明 Alpha 通道的 /art/hero-diorama-alpha.webp，零矩形边框
 * - 接收 scrollProgress (0..1) 驱动水渠轨道上的铜球/群青微球向中心水晶球汇聚旋转
 * - 悬停展示跟随鼠标的深岩灰「CLICK TO EXPLORE」气泡胶囊
 */
export default function HeroDioramaStage({ scrollProgress = 0, onExploreClick }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const artWrapRef = useRef(null);
  const tooltipRef = useRef(null);
  const progressRef = useRef(scrollProgress);
  const [hovered, setHovered] = useState(false);
  const pulseRef = useRef(0);

  progressRef.current = scrollProgress;

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const artWrap = artWrapRef.current;
    const tooltip = tooltipRef.current;
    if (!canvas || !stage) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let time = 0;

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      const rect = stage.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      mouse.tx = Math.max(0, Math.min(1, lx / width));
      mouse.ty = Math.max(0, Math.min(1, ly / height));

      if (tooltip) {
        tooltip.style.transform = `translate3d(${(lx - 66).toFixed(1)}px, ${(ly - 48).toFixed(1)}px, 0)`;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    stage.addEventListener('pointermove', onPointerMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      mouse.x += (mouse.tx - mouse.x) * 0.07;
      mouse.y += (mouse.ty - mouse.y) * 0.07;
      pulseRef.current *= 0.93;

      const sp = progressRef.current;

      if (artWrap && !prefersReduced) {
        const dx = (mouse.x - 0.5) * -18;
        const dy = (mouse.y - 0.5) * -12 - sp * 18;
        const sc = 1 + sp * 0.04 + pulseRef.current * 0.025;
        artWrap.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      const cx = width * 0.52 + (mouse.x - 0.5) * 12;
      const cy = height * 0.45 + (mouse.y - 0.5) * 10 - sp * 14;
      const baseR = Math.min(width, height) * (0.23 + pulseRef.current * 0.025);

      const orbits = [
        { rx: baseR * 1.38, ry: baseR * 0.5, rot: -0.3 + sp * 0.4 + (mouse.x - 0.5) * 0.12, speed: 0.65, color: 'rgba(42, 103, 156, 0.22)' },
        { rx: baseR * 1.04, ry: baseR * 0.38, rot: 0.34 - sp * 0.35 + (mouse.y - 0.5) * 0.12, speed: -0.9, color: 'rgba(46, 46, 56, 0.16)' },
      ];

      orbits.forEach((orb, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(orb.rot);

        ctx.beginPath();
        ctx.ellipse(0, 0, orb.rx, orb.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = orb.color;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        const angle = time * orb.speed + sp * Math.PI * 1.5 + idx * 2.2;
        const nx = Math.cos(angle) * orb.rx;
        const ny = Math.sin(angle) * orb.ry;

        // 立体光泽微球（模拟铜球/群青球沿轨道运转）
        const grad = ctx.createRadialGradient(nx - 1.5, ny - 1.5, 0.5, nx, ny, 5);
        if (idx === 0) {
          grad.addColorStop(0, '#93C5FD');
          grad.addColorStop(1, '#2A679C');
        } else {
          grad.addColorStop(0, '#E2B486');
          grad.addColorStop(1, '#8C5832');
        }
        ctx.beginPath();
        ctx.arc(nx, ny, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.restore();
      });

      if (!prefersReduced) {
        time += 0.014;
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      stage.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const handleStageClick = () => {
    pulseRef.current = 1;
    if (onExploreClick) onExploreClick();
  };

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleStageClick}
      className="relative w-full h-[360px] sm:h-[460px] lg:h-[580px] xl:h-[640px] cursor-pointer select-none flex items-center justify-center"
      role="button"
      tabIndex={0}
      aria-label="点击探索衍川产品与案例陈列室"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStageClick();
        }
      }}
    >
      <div
        ref={artWrapRef}
        className="w-full h-full flex items-center justify-center will-change-transform"
      >
        <img
          src="/art/hero-diorama-alpha.webp"
          alt="衍川科技空间智能与工程星盘装置"
          className="w-full h-full object-contain drop-shadow-[0_24px_36px_rgba(46,46,56,0.06)]"
        />
      </div>

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* 1:1 World Labs 跟随光标「CLICK TO EXPLORE」胶囊 */}
      <div
        ref={tooltipRef}
        className={`hidden lg:flex pointer-events-none absolute top-0 left-0 z-20 items-center px-3 py-1.5 rounded-md bg-ink text-alabaster text-[11px] font-sans tracking-[0.12em] uppercase shadow-md transition-opacity duration-150 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-999px, -999px, 0)' }}
      >
        <span>点击探索作品 · EXPLORE</span>
        <span
          className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-ink rotate-45"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
