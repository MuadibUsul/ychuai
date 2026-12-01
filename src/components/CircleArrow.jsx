import React from 'react';

/**
 * 1:1 复刻 World Labs 药丸主按钮右侧圆环箭头图标
 */
export default function CircleArrow({ size = 18, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="8.25" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M6.8 10H13.2M13.2 10L10.5 7.3M13.2 10L10.5 12.7"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
