import React from 'react';

// 衍序矩阵 (Generative Grid) — 适配 #2E2E38 深岩灰与 #2A679C 群青蓝双主题
export default function BrandLogo({ size = 28, light = false, className = '' }) {
  const primary = light ? '#F9F9FB' : '#2E2E38';
  const muted = light ? '#F9F9FB' : '#9494A8';
  const accent = light ? '#93C5FD' : '#2A679C';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="16" cy="18" r="4.4" fill={primary} />
      <rect x="27" y="13.6" width="24" height="8.8" rx="4.4" fill={primary} />
      <rect x="11.6" y="27.6" width="16" height="8.8" rx="4.4" fill={muted} fillOpacity={light ? '0.45' : '0.65'} />
      <circle cx="36" cy="32" r="4.4" fill={accent} />
      <circle cx="48" cy="32" r="4.4" fill={primary} />
      <rect x="11.6" y="41.6" width="24" height="8.8" rx="4.4" fill={primary} />
      <circle cx="48" cy="46" r="4.4" fill={muted} fillOpacity={light ? '0.45' : '0.65'} />
    </svg>
  );
}
