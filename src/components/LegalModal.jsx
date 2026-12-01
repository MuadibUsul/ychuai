import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { LEGAL_DOCS, SITE_CONFIG } from '../data/siteData';

export default function LegalModal({ docKey, onClose }) {
  useEffect(() => {
    if (!docKey) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [docKey, onClose]);

  if (!docKey) return null;
  const doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[80vh] rounded-2xl bg-ivory border border-black/[0.14] shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-black/[0.09] flex items-center justify-between">
          <div>
            <h3 className="font-serif text-base font-semibold text-ink">{doc.title}</h3>
            <p className="text-xs text-inkDim mt-0.5">{doc.sub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-inkSub hover:text-ink hover:bg-stoneBand"
            aria-label="关闭弹窗"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="px-6 py-5 overflow-y-auto text-sm text-inkSub leading-[1.85] space-y-4">
          {doc.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {docKey === 'icp' && (
            <p className="text-xs">
              工信部备案查询地址：
              <a
                href={SITE_CONFIG.icpUrl}
                target="_blank"
                rel="noreferrer"
                className="text-clay underline underline-offset-2 ml-1"
              >
                {SITE_CONFIG.icpUrl}
              </a>
            </p>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-black/[0.09] bg-paper flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-ink text-ivory hover:bg-[#2d2c29] px-5 py-1.5 rounded-full text-xs font-medium"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
