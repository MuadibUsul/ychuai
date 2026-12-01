import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'reicon-react';
import IconBox from './IconBox';
import { WORKSPACE_ITEMS } from '../data/siteData';

const OPEN_DELAY_MS = 120;
const CLOSE_DELAY_MS = 180;
const TRIANGLE_HOLD_MS = 220;

function sign(p1, p2, p3) {
  return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
}

function isPointInTriangle(pt, a, b, c) {
  const d1 = sign(pt, a, b);
  const d2 = sign(pt, b, c);
  const d3 = sign(pt, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/**
 * 桌面端多级菜单（保留开启延时、关闭延时与安全三角区保护）
 */
export default function DesktopSafeMenu({ onSelectCapability }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(WORKSPACE_ITEMS[0].id);

  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const switchTimerRef = useRef(null);
  const submenuRef = useRef(null);
  const prevCursorRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(openTimerRef.current);
      clearTimeout(closeTimerRef.current);
      clearTimeout(switchTimerRef.current);
    };
  }, []);

  const handleContainerEnter = () => {
    clearTimeout(closeTimerRef.current);
    if (!open) {
      openTimerRef.current = setTimeout(() => setOpen(true), OPEN_DELAY_MS);
    }
  };

  const handleContainerLeave = () => {
    clearTimeout(openTimerRef.current);
    clearTimeout(switchTimerRef.current);
    prevCursorRef.current = null;
    closeTimerRef.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  const handleParentMouseMove = (e) => {
    prevCursorRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleParentHover = (itemId, e) => {
    if (itemId === activeId) return;
    clearTimeout(switchTimerRef.current);

    const submenuEl = submenuRef.current;
    const prev = prevCursorRef.current;
    const curr = { x: e.clientX, y: e.clientY };

    if (submenuEl && prev) {
      const rect = submenuEl.getBoundingClientRect();
      const topLeft = { x: rect.left, y: rect.top };
      const bottomLeft = { x: rect.left, y: rect.bottom };

      if (curr.x > prev.x && isPointInTriangle(curr, prev, topLeft, bottomLeft)) {
        switchTimerRef.current = setTimeout(() => {
          setActiveId(itemId);
        }, TRIANGLE_HOLD_MS);
        return;
      }
    }

    setActiveId(itemId);
  };

  const activeItem = WORKSPACE_ITEMS.find((i) => i.id === activeId) || WORKSPACE_ITEMS[0];

  return (
    <div
      className="relative"
      onMouseEnter={handleContainerEnter}
      onMouseLeave={handleContainerLeave}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 py-2 text-[15px] text-slateNav hover:text-ink transition-colors"
      >
        <span>核心能力</span>
        <IconBox
          icon={ChevronDown}
          className={`transition-transform duration-200 ${open ? 'rotate-180 text-ink' : ''}`}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 top-full pt-3 z-50"
          onMouseEnter={() => clearTimeout(closeTimerRef.current)}
        >
          <div className="w-[580px] rounded-2xl bg-white border border-ink/10 shadow-editorial p-4 grid grid-cols-12 gap-4">
            <div className="col-span-5 flex flex-col gap-1" onMouseMove={handleParentMouseMove}>
              {WORKSPACE_ITEMS.map((item) => {
                const isActive = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={(e) => handleParentHover(item.id, e)}
                    onFocus={() => setActiveId(item.id)}
                    onClick={() => {
                      onSelectCapability(item.id);
                      setOpen(false);
                    }}
                    className={`w-full px-3.5 py-3 rounded-xl text-left text-[14px] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-alabaster text-ink font-medium'
                        : 'text-slateNav hover:text-ink'
                    }`}
                  >
                    <span>{item.sidebarLabel}</span>
                    <IconBox
                      icon={ChevronRight}
                      className={isActive ? 'text-ink' : 'opacity-0'}
                    />
                  </button>
                );
              })}
            </div>

            <div
              ref={submenuRef}
              onMouseEnter={() => clearTimeout(switchTimerRef.current)}
              className="col-span-7 rounded-xl bg-alabaster p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-mist">
                  {activeItem.enTag}
                </div>
                <div className="font-heading text-[20px] leading-snug text-ink">
                  {activeItem.title}
                </div>
                <p className="text-[13px] text-slateNav leading-relaxed line-clamp-3">
                  {activeItem.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectCapability(activeItem.id);
                  setOpen(false);
                }}
                className="self-start px-4 py-2 rounded-full bg-ink text-alabaster text-[13px] font-medium pill-btn"
              >
                查看架构详情 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
