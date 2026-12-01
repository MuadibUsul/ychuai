import React from 'react';
import BrandLogo from './BrandLogo';

/**
 * 1:1 复刻 World Labs /labs 与 World Builders 满版插画暗色卡片
 * - 左上白字标题 + 右上 50% 透明度品牌几何微标
 * - 底部毛玻璃标签（bg-gray-200/25 backdrop-blur-sm）+ 摘要 + Explore 链接
 * - 内发光细边 shadow-[inset_0_0_10px_rgba(255,255,255,0.12)]
 */
export default function ProductBentoCard({
  product,
  onSelect,
  translucent = false,
  className = '',
}) {
  return (
    <article
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className={`group cursor-pointer relative min-h-[390px] xl:min-h-[410px] rounded-2xl overflow-hidden p-6 sm:p-7 flex flex-col justify-between shadow-[inset_0_0_10px_rgba(255,255,255,0.12)] border border-white/10 transition-transform duration-150 active:scale-[0.985] ${className}`}
    >
      {!translucent && (
        <>
          <img
            src={product.art}
            alt={product.title}
            className="absolute inset-0 w-full h-full object-cover brightness-[0.76] group-hover:brightness-[0.84] group-hover:scale-[1.025] transition-all duration-1000"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(17,17,17,0.72) 0%, rgba(17,17,17,0.16) 44%, rgba(17,17,17,0.88) 100%)',
            }}
          />
        </>
      )}

      {translucent && (
        <div className="pointer-events-none absolute inset-0 bg-black/25 group-hover:bg-black/15 backdrop-blur-[2px] transition-colors duration-500" />
      )}

      {/* 顶部标题 + 右上角品牌微标 */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        <h3 className="text-[20px] lg:text-[24px] font-medium leading-[1.22] text-alabaster max-w-[85%]">
          {product.title}
        </h3>
        <div className="opacity-55 group-hover:opacity-90 transition-opacity shrink-0 pt-0.5">
          <BrandLogo size={20} light />
        </div>
      </div>

      {/* 底部毛玻璃标签 + 简介 + 探索动作 */}
      <div className="relative z-10 space-y-3.5 pt-12">
        <div className="flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-[8px] bg-gray-200/25 backdrop-blur-sm text-[11px] sm:text-[12px] tracking-[0.1em] uppercase text-alabaster"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="text-[14px] sm:text-[15px] text-alabaster/90 leading-[1.58] line-clamp-3">
          {product.summary}
        </p>

        <div className="pt-0.5 flex items-center justify-between text-[14px] font-medium text-alabaster">
          <span className="underline underline-offset-4 group-hover:opacity-85 transition-opacity">
            查看详情 →
          </span>
          {product.liveUrl && (
            <span className="text-[12px] font-mono text-alabaster/75">LIVE ↗</span>
          )}
        </div>
      </div>
    </article>
  );
}
