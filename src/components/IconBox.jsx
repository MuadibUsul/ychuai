import React from 'react';

/**
 * 严格遵循 DESIGN.md 图标规范：
 * Reicon 图标本体 18px、线条粗细 1.5px，置于 24px × 24px 透明外框内。
 */
export default function IconBox({ icon: Icon, className = '' }) {
  return (
    <span
      className={`w-6 h-6 inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <Icon size={18} strokeWidth={1.5} />
    </span>
  );
}
