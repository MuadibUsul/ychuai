import React from 'react';

// 03 · 衍序矩阵 (Generative Grid) — 衍川科技原创矢量标识
export default function BrandLogo({ size = 30 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="16" cy="18" r="4.2" fill="#141413" />
      <rect x="27" y="13.8" width="24" height="8.4" rx="4.2" fill="#141413" />
      <rect x="11.8" y="27.8" width="16" height="8.4" rx="4.2" fill="#575650" fillOpacity="0.45" />
      <circle cx="36" cy="32" r="4.2" fill="#C96442" />
      <circle cx="48" cy="32" r="4.2" fill="#141413" />
      <rect x="11.8" y="41.8" width="24" height="8.4" rx="4.2" fill="#141413" />
      <circle cx="48" cy="46" r="4.2" fill="#575650" fillOpacity="0.45" />
    </svg>
  );
}
