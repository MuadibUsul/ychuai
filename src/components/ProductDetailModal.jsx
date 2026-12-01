import React, { useEffect, useState } from 'react';
import { ArrowRightUp, X } from 'reicon-react';
import CircleArrow from './CircleArrow';
import IconBox from './IconBox';

export default function ProductDetailModal({ product, onClose, onConsult }) {
  const [showRealUi, setShowRealUi] = useState(Boolean(product?.uiShot));

  useEffect(() => {
    setShowRealUi(Boolean(product?.uiShot));
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const bannerSrc = showRealUi && product.uiShot ? product.uiShot : product.art;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/65 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[92vh] rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col">
        {/* 顶部纯净 16:9 媒体视窗（无遮挡展示线上真实产品界面或建筑版画） */}
        <div className="relative aspect-[16/8.5] bg-nightBand shrink-0 overflow-hidden border-b border-ink/10">
          <img
            src={bannerSrc}
            alt={product.title}
            className="w-full h-full object-cover object-top transition-all duration-500"
          />

          {product.uiShot && (
            <div className="absolute top-4 left-4 flex items-center gap-1 p-1 rounded-full bg-black/60 backdrop-blur-md text-[12px] shadow-md">
              <button
                type="button"
                onClick={() => setShowRealUi(true)}
                className={`px-3 py-1 rounded-full transition-colors ${
                  showRealUi ? 'bg-white text-ink font-medium' : 'text-alabaster/85 hover:text-white'
                }`}
              >
                线上真实界面
              </button>
              <button
                type="button"
                onClick={() => setShowRealUi(false)}
                className={`px-3 py-1 rounded-full transition-colors ${
                  !showRealUi ? 'bg-white text-ink font-medium' : 'text-alabaster/85 hover:text-white'
                }`}
              >
                建筑版画视图
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭产品详情"
            className="absolute top-4 right-4 p-2 rounded-full bg-black/55 hover:bg-black/80 text-alabaster backdrop-blur-md transition-colors"
          >
            <IconBox icon={X} />
          </button>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-[8px] bg-alabaster border border-ink/[0.08] text-[11px] font-medium tracking-[0.08em] uppercase text-slateNav"
                >
                  {t}
                </span>
              ))}
            </div>
            <h3
              id="product-modal-title"
              className="font-heading text-[24px] sm:text-[30px] leading-tight text-ink"
            >
              {product.title}
            </h3>
          </div>

          <p className="text-[15px] sm:text-[16px] text-slateNav leading-[1.76]">
            {product.details}
          </p>

          {product.deliverables && (
            <div className="space-y-3 pt-1">
              <div className="text-[12px] font-mono tracking-[0.12em] uppercase text-mist">
                CORE ARCHITECTURE & HIGHLIGHTS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {product.deliverables.map((d) => (
                  <div
                    key={d}
                    className="rounded-xl bg-alabaster px-4 py-3.5 text-[13px] font-medium text-ink leading-snug"
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {product.liveUrl ? (
                <a
                  href={product.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full bg-cerulean text-alabaster text-[14px] font-medium pill-btn"
                >
                  <span>访问线上官网 ({new URL(product.liveUrl).hostname})</span>
                  <ArrowRightUp size={15} strokeWidth={1.7} />
                </a>
              ) : (
                <span className="text-[13px] text-mist">支持企业专属定制与 100% 源码移交</span>
              )}

              {product.secondaryUrl && (
                <a
                  href={product.secondaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-full bg-alabaster hover:bg-ink/[0.08] text-ink text-[14px] font-medium transition-colors"
                >
                  <span>{product.secondaryLabel}</span>
                  <ArrowRightUp size={14} strokeWidth={1.6} />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                onConsult(product);
                onClose();
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-ink text-alabaster text-[15px] font-medium pill-btn"
            >
              <span>咨询合作或同类定制</span>
              <CircleArrow />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
