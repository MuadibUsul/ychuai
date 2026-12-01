import React, { useEffect, useRef, useState } from 'react';
import { ArrowRightUp } from 'reicon-react';
import CircleArrow from './CircleArrow';
import { WORKSPACE_ITEMS } from '../data/siteData';

/**
 * 1:1 复刻 World Labs "From pixels to worlds"
 * - 居中 64px 衬线 H2 + max-w-2xl 雾灰导语
 * - 左侧 5 项风琴折叠面板，带垂直平滑滑动的 16px 微缩手绘水晶球指示器（stylized-orb）
 * - 激活项带 bg-ink/5 "立即咨询 ↗" 药丸与旋转十字 + / −
 * - 右侧 aspect-video rounded-2xl 高精度动态视觉窗
 */
export default function CapabilitiesAccordion({ activeId, onChangeActive, onConsultItem }) {
  const rowRefs = useRef([]);
  const listRef = useRef(null);
  const [orbTop, setOrbTop] = useState(26);

  const activeIdx = Math.max(
    0,
    WORKSPACE_ITEMS.findIndex((i) => i.id === activeId)
  );
  const current = WORKSPACE_ITEMS[activeIdx] || WORKSPACE_ITEMS[0];

  useEffect(() => {
    const updateOrb = () => {
      const rowEl = rowRefs.current[activeIdx];
      const listEl = listRef.current;
      if (!rowEl || !listEl) return;
      const listRect = listEl.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();
      // 对齐当前行标题中心高度（标题首行偏移约 26px）
      setOrbTop(rowRect.top - listRect.top + 24);
    };

    updateOrb();
    const timer = setTimeout(updateOrb, 320);
    window.addEventListener('resize', updateOrb, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateOrb);
    };
  }, [activeIdx]);

  return (
    <div className="space-y-14 lg:space-y-20">
      <div className="text-center max-w-3xl mx-auto space-y-5">
        <h2 className="font-heading text-[40px] sm:text-[54px] lg:text-[64px] leading-[1.16] tracking-[-0.04em] text-ink">
          从业务构想到原生系统
        </h2>
        <p className="text-[16px] lg:text-[20px] text-mist leading-[1.56] max-w-2xl mx-auto">
          融合自研产品底座与企业级工程规范，让大模型推理、原生移动体验与高可靠业务系统无缝协同。
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 lg:gap-12">
        {/* 左侧风琴面板（带垂直平滑平移微缩水晶球） */}
        <div className="w-full lg:w-1/2 lg:max-w-[540px]">
          <div ref={listRef} className="relative pl-7">
            {/* 16px 微缩立体水晶球指示器（平滑平移跟随激活项） */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-0 w-4 h-4 rounded-full transition-[top] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-sm"
              style={{
                top: `${orbTop}px`,
                background:
                  'radial-gradient(circle at 32% 30%, #B8DCFF 0%, #3E7CB1 45%, #1E293B 88%)',
              }}
            />

            <div className="divide-y divide-mist/20 border-b border-mist/20">
              {WORKSPACE_ITEMS.map((item, idx) => {
                const isOpen = item.id === current.id;
                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      rowRefs.current[idx] = el;
                    }}
                    className="py-4 lg:py-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => onChangeActive(item.id)}
                          aria-expanded={isOpen}
                          className={`text-left font-heading text-[24px] lg:text-[30px] leading-[1.2] tracking-[-0.03em] transition-colors ${
                            isOpen ? 'text-ink' : 'text-mist hover:text-ink/80'
                          }`}
                        >
                          {item.sidebarLabel}
                        </button>

                        {isOpen && (
                          item.liveUrl ? (
                            <a
                              href={item.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ink/[0.06] hover:bg-ink/[0.11] text-slateNav hover:text-ink text-[12px] font-medium transition-colors"
                            >
                              <span>{item.ctaBadge || '访问官网'}</span>
                              <ArrowRightUp size={13} strokeWidth={1.6} />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onConsultItem(item)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ink/[0.06] hover:bg-ink/[0.11] text-slateNav hover:text-ink text-[12px] font-medium transition-colors"
                            >
                              <span>获取方案</span>
                              <ArrowRightUp size={13} strokeWidth={1.6} />
                            </button>
                          )
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onChangeActive(item.id)}
                        aria-label={isOpen ? '收起详情' : '展开详情'}
                        className="w-7 h-7 flex items-center justify-center text-mist hover:text-ink transition-colors shrink-0"
                      >
                        <span className="relative w-3.5 h-3.5 block">
                          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.25px] bg-current" />
                          <span
                            className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.25px] bg-current transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
                              isOpen ? 'rotate-90 opacity-0' : 'rotate-0 opacity-100'
                            }`}
                          />
                        </span>
                      </button>
                    </div>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
                      }`}
                    >
                      <div className="overflow-hidden pr-4">
                        <p className="text-[16px] text-mist leading-[1.6]">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pl-7">
            <a
              href="#contact"
              className="inline-flex items-center gap-3 px-5 py-4 rounded-full bg-ink text-alabaster text-[16px] leading-none font-medium pill-btn"
            >
              <span>预约定制研发</span>
              <CircleArrow />
            </a>
          </div>
        </div>

        {/* 右侧：16:9 圆角交互演示窗 */}
        <div className="w-full lg:flex-1">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-nightBand shadow-editorial border border-ink/[0.06]">
            <img
              key={current.art}
              src={current.art}
              alt={current.title}
              className="w-full h-full object-cover opacity-85 transition-all duration-700"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(17,17,17,0.32) 0%, rgba(17,17,17,0.5) 54%, rgba(17,17,17,0.9) 100%)',
              }}
            />

            <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-[8px] bg-white/20 backdrop-blur-sm text-alabaster text-[11px] tracking-[0.12em] uppercase">
                {current.enTag}
              </span>
              <div className="flex items-center gap-4 text-alabaster/90">
                {current.metrics.map((m) => (
                  <span key={m.label} className="text-[12px] font-mono tabular-nums">
                    {m.label} · <strong>{m.value}</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="absolute inset-x-5 bottom-5 space-y-3.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {current.nodes.map((node, i) => (
                  <div
                    key={node.label}
                    className="rounded-xl bg-white/15 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-alabaster"
                  >
                    <div className="text-[10px] font-mono text-alabaster/65">0{i + 1}</div>
                    <div className="text-[13px] font-medium mt-0.5">{node.label}</div>
                    <div className="text-[11px] font-mono text-alabaster/75">{node.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
