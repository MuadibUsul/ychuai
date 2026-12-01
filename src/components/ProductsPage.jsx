import React, { useEffect, useRef, useState } from 'react';
import ProductBentoCard from './ProductBentoCard';
import { PRODUCTS_CATALOG, LABS_SECTIONS } from '../data/siteData';

/**
 * 1:1 复刻 https://worldlabs.ai/labs ("World Builders") 产品与案例陈列专页
 * - 12 栏编辑式分屏首屏（双色 80px 衬线大标题 + 右侧 16:9 旗舰视觉）
 * - 桌面端 128px 左侧固定锚点导轨（Scroll-Spy） + 全屏 sticky 交叉溶解暗色背景画布
 * - 3 组不对称 Bento 产品展示段（自研产品 / 智能体 / 业务中台，其中第 3 组采用半透明透景卡片）
 * - 底部浅色「FEATURED SHOWCASE →」9+3 栏精选产品速览
 */
export default function ProductsPage({ onSelectProduct, onConsultProduct }) {
  const [activeSec, setActiveSec] = useState(LABS_SECTIONS[0].id);
  const secRefs = useRef({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSec(entry.target.dataset.secId);
          }
        });
      },
      { rootMargin: '-32% 0px -48% 0px', threshold: 0.05 }
    );

    Object.values(secRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const productMap = Object.fromEntries(PRODUCTS_CATALOG.map((p) => [p.id, p]));

  const scrollToSec = (id) => {
    setActiveSec(id);
    secRefs.current[id]?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-alabaster text-ink">
      {/* 移动端/平板端横向次级锚点栏 */}
      <div className="xl:hidden sticky top-[68px] lg:top-[72px] z-30 bg-alabaster/95 backdrop-blur-md border-b border-ink/10 px-6 py-3 flex items-center gap-6 overflow-x-auto text-[12px] tracking-[0.12em] uppercase">
        {LABS_SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollToSec(s.id)}
            className={`whitespace-nowrap font-medium transition-colors ${
              activeSec === s.id ? 'text-ink' : 'text-mist hover:text-ink'
            }`}
          >
            {s.railLabel}
          </button>
        ))}
        <button
          type="button"
          onClick={() => scrollToSec('showcase')}
          className={`whitespace-nowrap font-medium transition-colors ${
            activeSec === 'showcase' ? 'text-ink' : 'text-mist hover:text-ink'
          }`}
        >
          SHOWCASE · 精选
        </button>
      </div>

      {/* 1. /labs 12 栏双色大标题首屏 */}
      <section className="pt-10 pb-14 lg:pt-14 lg:pb-20 px-6 lg:px-10">
        <div className="max-w-screen-2xl mx-auto xl:w-[calc(100%-8rem)] xl:ml-auto xl:mr-0 grid grid-cols-1 xl:grid-cols-12 gap-8 items-center">
          <div className="xl:col-span-6 space-y-6">
            <h1 className="font-heading text-[48px] sm:text-[64px] lg:text-[78px] leading-[1.02] tracking-[-0.04em]">
              <span className="block text-ink">衍川造物</span>
              <span className="block text-ink/45 mt-1">构想化为现实</span>
            </h1>
            <p className="text-[16px] lg:text-[20px] text-slateNav leading-[1.58] max-w-xl">
              探索衍川科技已正式上线的自研产品（Veynod 多智能体控制平面、士恒钣金 SheetMetal OS）与企业级定制工程代表作。
            </p>
          </div>

          <div className="xl:col-span-6">
            <div
              onClick={() => onSelectProduct(productMap.veynod)}
              className="cursor-pointer group aspect-video rounded-2xl overflow-hidden shadow-editorial relative bg-nightBand"
            >
              <img
                src="/art/ui-veynod.webp"
                alt="Veynod 多智能体共享黑板与 MCP 控制平面"
                className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(17,17,17,0.05) 0%, rgba(17,17,17,0.12) 60%, rgba(17,17,17,0.82) 100%)',
                }}
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-alabaster text-[13px]">
                <span className="px-3 py-1 rounded-[8px] bg-black/55 backdrop-blur-md font-mono">
                  LIVE · VEYNOD.COM
                </span>
                <span className="underline underline-offset-4">查看 Veynod 详情 →</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 全屏 Sticky 交叉溶解暗色舞台 + 128px 左侧固定锚点导轨 */}
      <div className="relative bg-nightBand text-alabaster">
        {/* Sticky 100vh 交叉溶解背景画布 */}
        <div className="sticky top-0 left-0 h-screen w-full overflow-hidden pointer-events-none z-0">
          {LABS_SECTIONS.map((sec) => {
            const active = activeSec === sec.id;
            return (
              <img
                key={sec.id}
                src={sec.backdrop}
                alt=""
                className={`absolute inset-0 w-full h-full object-cover brightness-[0.42] blur-[3px] transition-opacity duration-700 ease-in-out ${
                  active ? 'opacity-100' : 'opacity-0'
                }`}
              />
            );
          })}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(17,17,17,0.95) 0%, rgba(17,17,17,0.82) 14%, rgba(17,17,17,0.35) 36%, rgba(17,17,17,0.45) 100%)',
            }}
          />
        </div>

        {/* 桌面端左侧固定 128px 导轨 */}
        <aside className="hidden xl:block sticky top-44 left-8 z-20 h-0 w-36 pl-8">
          <div className="flex flex-col gap-3.5 text-[13px] tracking-[0.12em] uppercase">
            {LABS_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSec(s.id)}
                className={`text-left transition-opacity ${
                  activeSec === s.id
                    ? 'text-alabaster font-semibold opacity-100'
                    : 'text-alabaster/40 hover:text-alabaster/75'
                }`}
              >
                {s.railLabel.split(' · ')[1]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => scrollToSec('showcase')}
              className={`text-left transition-opacity ${
                activeSec === 'showcase'
                  ? 'text-alabaster font-semibold opacity-100'
                  : 'text-alabaster/40 hover:text-alabaster/75'
              }`}
            >
              精选速览
            </button>
          </div>
        </aside>

        {/* 重叠在 100vh Sticky 舞台上的三组 Bento 案例流 */}
        <div className="relative z-10 -mt-[100vh] pb-24 lg:pb-32 space-y-28 lg:space-y-36 px-6 lg:px-10">
          {LABS_SECTIONS.map((sec, sIdx) => {
            const cards = sec.items.map((id) => productMap[id]).filter(Boolean);
            const isTranslucentBand = sIdx === 2; // 第 3 组采用 World Labs Simulate 同款半透明透景卡片
            return (
              <section
                key={sec.id}
                ref={(el) => {
                  secRefs.current[sec.id] = el;
                }}
                data-sec-id={sec.id}
                className="pt-24 lg:pt-28 max-w-screen-2xl mx-auto xl:w-[calc(100%-8rem)] xl:ml-auto xl:mr-0 space-y-8 scroll-mt-16"
              >
                <div className="space-y-4 max-w-2xl">
                  <div className="text-[13px] font-medium tracking-[0.14em] uppercase text-alabaster/55">
                    {sec.eyebrow}
                  </div>
                  <h2 className="font-heading text-[40px] lg:text-[64px] leading-[1.15] tracking-[-0.04em] text-alabaster">
                    {sec.title}
                  </h2>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {sec.pills.map((p) => (
                      <span
                        key={p}
                        className="px-2.5 py-1 rounded-[8px] bg-gray-200/20 backdrop-blur-sm text-[11px] tracking-[0.12em] uppercase text-alabaster"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                  <p className="text-[16px] lg:text-[20px] text-alabaster/90 leading-[1.55] pt-1">
                    {sec.lead}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-6">
                  {cards.map((item, cIdx) => {
                    const spans =
                      cards.length === 2
                        ? ['xl:col-span-6', 'xl:col-span-6']
                        : ['xl:col-span-5', 'xl:col-span-3', 'xl:col-span-4'];
                    return (
                      <ProductBentoCard
                        key={`${sec.id}-${item.id}`}
                        product={item}
                        onSelect={onSelectProduct}
                        translucent={isTranslucentBand}
                        className={spans[cIdx % spans.length]}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* 3. 1:1 复刻底部浅色 "PRODUCT SHOWCASE →" 9 + 3 栏精选陈列带 */}
      <section
        ref={(el) => {
          secRefs.current.showcase = el;
        }}
        data-sec-id="showcase"
        className="py-20 lg:py-28 px-6 lg:px-10 bg-alabaster scroll-mt-20"
      >
        <div className="max-w-screen-2xl mx-auto xl:w-[calc(100%-8rem)] xl:ml-auto xl:mr-0 space-y-10">
          <div className="pb-5 border-b border-ink/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onSelectProduct(productMap.veynod)}
              className="group inline-flex items-center gap-2 text-[18px] lg:text-[20px] font-medium tracking-[0.08em] uppercase text-ink"
            >
              <span>SHIPPED & SHOWCASE · 线上产品与精选交付</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-end">
            <div className="xl:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-6">
              {PRODUCTS_CATALOG.slice(0, 3).map((item) => (
                <article
                  key={`sc-${item.id}`}
                  onClick={() => onSelectProduct(item)}
                  className="group cursor-pointer flex flex-col justify-between gap-4 h-full"
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium tracking-[0.12em] uppercase text-mist">
                      SHOWCASE · {item.groupLabel}
                    </div>
                    <h3 className="text-[20px] font-medium text-ink leading-snug line-clamp-2">
                      {item.title.split('：')[0]}
                    </h3>
                    <p className="text-[14px] lg:text-[15px] text-slateNav leading-relaxed line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mt-2">
                    <img
                      src={item.art}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-20"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(249,249,251,0.92) 0%, rgba(249,249,251,0) 100%)',
                      }}
                    />
                  </div>
                </article>
              ))}
            </div>

            <aside className="xl:col-span-3 space-y-4 pb-2">
              <p className="text-[16px] text-ink leading-[1.6]">
                每一套系统均由衍川核心工程团队从零构建——兼顾自研产品级设计美感与生产级稳定性。
              </p>
              <button
                type="button"
                onClick={() => onConsultProduct({ title: '专属定制研发', inquiryCategory: '现代 SaaS 与业务管理系统' })}
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-ink underline underline-offset-4 hover:text-cerulean transition-colors"
              >
                <span>预约定制你的专属产品</span>
                <span>→</span>
              </button>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
