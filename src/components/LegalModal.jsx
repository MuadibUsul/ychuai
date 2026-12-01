import React, { useEffect } from 'react';
import { X } from 'reicon-react';
import IconBox from './IconBox';
import { LEGAL_DOCS, SITE_CONFIG } from '../data/siteData';

export default function LegalModal({ docKey, onClose }) {
  useEffect(() => {
    if (!docKey) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [docKey, onClose]);

  if (!docKey) return null;
  const doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-ink/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="w-full max-w-xl max-h-[82vh] rounded-2xl bg-white border border-ink/10 shadow-editorial p-8 flex flex-col gap-6 overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="legal-modal-title" className="font-heading text-[24px] text-ink leading-snug">
              {doc.title}
            </h3>
            <p className="text-[12px] font-mono text-mist mt-1">{doc.sub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slateNav hover:text-ink hover:bg-alabaster transition-colors"
            aria-label="关闭弹窗"
          >
            <IconBox icon={X} />
          </button>
        </div>

        <div className="overflow-y-auto text-[15px] text-slateNav leading-[1.85] space-y-4">
          {doc.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {docKey === 'icp' && (
            <p className="text-[13px]">
              工信部备案查询地址：
              <a
                href={SITE_CONFIG.icpUrl}
                target="_blank"
                rel="noreferrer"
                className="text-cerulean underline underline-offset-4 ml-1"
              >
                {SITE_CONFIG.icpUrl}
              </a>
            </p>
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-ink/10">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-full bg-ink text-alabaster text-[14px] font-medium pill-btn"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
