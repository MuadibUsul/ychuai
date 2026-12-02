import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, Check, Copy, Menu, X } from 'reicon-react';
import BrandLogo from './components/BrandLogo';
import IconBox from './components/IconBox';
import CircleArrow from './components/CircleArrow';
import DesktopSafeMenu from './components/DesktopSafeMenu';
import HeroDioramaStage from './components/HeroDioramaStage';
import CapabilitiesAccordion from './components/CapabilitiesAccordion';
import ProductBentoCard from './components/ProductBentoCard';
import ProductDetailModal from './components/ProductDetailModal';
import ProductsPage from './components/ProductsPage';
import Reveal from './components/Reveal';
import LegalModal from './components/LegalModal';
import {
  SITE_CONFIG,
  WORKSPACE_ITEMS,
  PRODUCTS_CATALOG,
  PRACTICE_INSIGHTS,
  INQUIRY_CATEGORIES,
} from './data/siteData';

function formatShanghaiTime() {
  try {
    const t = new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
    return `${t} CST`;
  } catch {
    return '--:--:-- CST';
  }
}

function getInitialRoute() {
  if (typeof window === 'undefined') return 'home';
  return window.location.pathname.startsWith('/labs') ? 'labs' : 'home';
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute);
  const [clockStr, setClockStr] = useState(formatShanghaiTime);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeWsId, setActiveWsId] = useState(WORKSPACE_ITEMS[0].id);
  const [productFilter, setProductFilter] = useState('all');
  const [activeProduct, setActiveProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [legalDoc, setLegalDoc] = useState(null);
  const [toast, setToast] = useState('');

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const heroPinRef = useRef(null);
  const heroTextRef = useRef(null);
  const heroScrollRef = useRef(0);
  const toastTimerRef = useRef(null);
  const contactApiUrl = import.meta.env.VITE_CONTACT_API_URL || '/api/contact';

  useEffect(() => {
    const timer = setInterval(() => setClockStr(formatShanghaiTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/labs') ? 'labs' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // 1:1 复刻 World Labs 首屏 60fps 阻尼平滑 Scroll-Pin 与文字光学虚化退场
  useEffect(() => {
    if (route !== 'home') return undefined;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    let currentProg = 0;
    let targetProg = 0;

    const updateTarget = () => {
      const pinEl = heroPinRef.current;
      if (!pinEl) return;
      const rect = pinEl.getBoundingClientRect();
      const pinDist = Math.max(1, pinEl.offsetHeight - window.innerHeight);
      targetProg = Math.min(1, Math.max(0, -rect.top / pinDist));
    };

    const smoothLoop = () => {
      const diff = targetProg - currentProg;
      if (Math.abs(diff) > 0.0004) {
        currentProg += diff * 0.11;
        heroScrollRef.current = currentProg;

        const textEl = heroTextRef.current;
        if (textEl) {
          const fadeProg = Math.min(1, Math.max(0, (currentProg - 0.26) / 0.68));
          textEl.style.opacity = `${Math.max(0, 1 - fadeProg).toFixed(3)}`;
          textEl.style.filter = fadeProg > 0.01 ? `blur(${(fadeProg * 15).toFixed(2)}px)` : 'none';
          textEl.style.transform = `translate3d(0, ${(-fadeProg * 32).toFixed(1)}px, 0)`;
        }
      }
      rafId = requestAnimationFrame(smoothLoop);
    };

    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });
    updateTarget();
    rafId = requestAnimationFrame(smoothLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
    };
  }, [route]);

  const navigateTo = (nextRoute, hashId = '') => {
    setMenuOpen(false);
    const nextPath = nextRoute === 'labs' ? '/labs' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath + (hashId ? `#${hashId}` : ''));
    }
    setRoute(nextRoute);

    requestAnimationFrame(() => {
      if (hashId) {
        setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const showToast = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(''), 2600);
  };

  const handleCopyEmail = async () => {
    if (!SITE_CONFIG.contactEmail) return;
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contactEmail);
      showToast(`已复制：${SITE_CONFIG.contactEmail}`);
    } catch {
      showToast('请手动复制邮箱地址');
    }
  };

  const handleSelectCapability = (id) => {
    setActiveWsId(id);
    navigateTo('home', 'capabilities');
  };

  const handleConsultTarget = (categoryLabel, titleLabel) => {
    if (categoryLabel) setSelectedCategory(categoryLabel);
    setMessage(`您好，我想咨询【${titleLabel || categoryLabel}】方向的合作方案与周期评估。`);
    navigateTo('home', 'contact');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setFeedback({ type: 'error', text: '请完整填写您的称呼、联系方式与项目简述。' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch(contactApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          category: selectedCategory || '未指定',
          message: message.trim(),
          website,
          source: window.location.href,
        }),
        signal: controller.signal,
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) {
        const fallback =
          res.status === 503 || res.status === 404 || res.status === 405
            ? '企业微信接收通道尚未接通，请检查服务端 Webhook 配置。'
            : res.status === 429
              ? '提交过于频繁，请稍后再试。'
              : '提交失败，请稍后重试。';
        setFeedback({ type: 'error', text: data.message || data.error || fallback });
        return;
      }

      setReceipt({
        leadId: data.leadId || 'YC-RECEIVED',
        name: name.trim(),
        contact: contact.trim(),
        category: selectedCategory || '项目合作咨询',
        text: data.message || '需求已直达衍川项目顾问群，我们将在 1 个工作日内与您对接。',
      });
      showToast('已直达企业微信顾问群');
      setName('');
      setContact('');
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err?.name === 'AbortError'
            ? '请求超时，请检查网络后重试。'
            : '网络异常，表单未能送达。请检查网络后重试。',
      });
    } finally {
      clearTimeout(timer);
      setSubmitting(false);
    }
  };

  const filteredProducts =
    productFilter === 'all'
      ? PRODUCTS_CATALOG
      : PRODUCTS_CATALOG.filter((p) => p.group === productFilter);

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      {/* 1:1 72px Sticky 导航栏（无顶部黑色横条） */}
      <header className="sticky top-0 z-40 bg-alabaster/92 backdrop-blur-md border-b border-ink/[0.08]">
        <div className="max-w-screen-2xl mx-auto px-6 lg:px-10 h-[62px] lg:h-[72px] flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 shrink-0 group"
          >
            <BrandLogo size={30} className="transition-transform duration-300 group-hover:scale-105" />
            <span className="text-[19px] font-medium tracking-[-0.025em] text-ink">
              {SITE_CONFIG.brandCn}
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-8 text-[16px]">
            <button
              type="button"
              onClick={() => navigateTo('home', 'manifesto')}
              className="text-slateNav hover:text-ink transition-colors"
            >
              关于衍川
            </button>
            <button
              type="button"
              onClick={() => navigateTo('labs')}
              className={`transition-colors ${
                route === 'labs' ? 'text-ink font-medium' : 'text-slateNav hover:text-ink'
              }`}
            >
              产品与案例
            </button>
            <DesktopSafeMenu onSelectCapability={handleSelectCapability} />
            <button
              type="button"
              onClick={() => navigateTo('home', 'insights')}
              className="text-slateNav hover:text-ink transition-colors"
            >
              研究与洞察
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'contact')}
              className="text-slateNav hover:text-ink transition-colors"
            >
              联系合作
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('home', 'contact')}
              className="hidden sm:inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-ink text-alabaster text-[15px] leading-none font-medium pill-btn"
            >
              发起项目沟通
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-full text-slateNav hover:text-ink"
              aria-label="切换菜单"
            >
              <IconBox icon={menuOpen ? X : Menu} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-ink/10 bg-alabaster px-6 py-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => navigateTo('labs')}
              className="py-2 text-left text-[16px] text-ink font-medium"
            >
              产品与案例 (/labs)
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'capabilities')}
              className="py-2 text-left text-[16px] text-ink font-medium"
            >
              核心能力
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'manifesto')}
              className="py-2 text-left text-[16px] text-ink font-medium"
            >
              关于衍川
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'insights')}
              className="py-2 text-left text-[16px] text-ink font-medium"
            >
              研究与洞察
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'contact')}
              className="py-2 text-left text-[16px] text-ink font-medium"
            >
              联系合作
            </button>
          </div>
        )}
      </header>

      {route === 'labs' ? (
        <ProductsPage
          onSelectProduct={setActiveProduct}
          onConsultProduct={(prod) =>
            handleConsultTarget(prod.inquiryCategory, prod.title?.split('：')[0] || prod.title)
          }
        />
      ) : (
        <main className="flex flex-col gap-24 lg:gap-32">
          {/* 1. HERO：1:1 World Labs 阻尼 Scroll-Pin 圆角舞台 + 逐行光学对焦 80px 双色衬线标题 */}
          <section id="home" ref={heroPinRef} className="pt-4 lg:pt-6 px-6 lg:px-10 lg:h-[160svh]">
            <div className="max-w-screen-2xl mx-auto lg:sticky lg:top-[86px]">
              <div className="rounded-2xl bg-white shadow-[0_8px_24px_rgba(46,46,56,0.03)] px-6 sm:px-10 lg:px-14 py-10 lg:py-6 min-h-[calc(100svh-108px)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center overflow-hidden">
                <div
                  ref={heroTextRef}
                  className="lg:col-span-6 space-y-6 will-change-[transform,opacity,filter]"
                >
                  <h1 className="font-heading text-[44px] sm:text-[64px] xl:text-[80px] leading-[1.04] tracking-[-0.04em]">
                    <span className="block text-ink optical-line-1">衍川科技</span>
                    <span className="block text-mist mt-1 optical-line-2">原生智能工程</span>
                  </h1>

                  <p className="text-[17px] lg:text-[20px] text-mist leading-[1.56] max-w-lg optical-line-3">
                    衍川科技致力于构建下一代 AI 原生软件：让智能体与工程系统感知业务、推演逻辑并在真实场景中稳定运行。
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <HeroDioramaStage
                    scrollProgressRef={heroScrollRef}
                    onExploreClick={() =>
                      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. FROM IDEAS TO SYSTEMS：1:1 滑动微缩球风琴面板 + 16:9 架构窗 */}
          <section id="capabilities" className="px-6 lg:px-10 scroll-mt-24">
            <div className="max-w-screen-2xl mx-auto">
              <Reveal>
                <CapabilitiesAccordion
                  activeId={activeWsId}
                  onChangeActive={setActiveWsId}
                  onConsultItem={(item) => handleConsultTarget('', item.sidebarLabel)}
                />
              </Reveal>
            </div>
          </section>

          {/* 3. EDITORIAL MISSION SPLIT：1:1 5:7 版画拱门 + 白底宣言卡 */}
          <section id="manifesto" className="px-6 lg:px-10 scroll-mt-24">
            <div className="max-w-screen-2xl mx-auto">
              <Reveal>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-white shadow-editorial min-h-[380px]">
                    <img
                      src="/art/manifesto-arch.jpg"
                      alt="衍川工程美学拱门与流脉版画"
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-1000"
                    />
                  </div>

                  <div className="lg:col-span-7 rounded-2xl bg-white shadow-editorial p-8 sm:p-12 lg:px-14 lg:py-16 xl:p-24 flex flex-col justify-between gap-10">
                    <div className="space-y-6">
                      <h2 className="font-heading text-[36px] sm:text-[48px] xl:text-[60px] leading-[1.18] tracking-[-0.04em] text-ink">
                        将感知转化为推理，把构想锻造为长期资产。
                      </h2>
                      <p className="text-[16px] lg:text-[20px] text-mist leading-[1.6] max-w-2xl">
                        广州衍川科技有限公司立足广州，坚持以自研产品的工程规范打磨每一套定制系统。核心架构师直连交付，每周提供可运行构建，100% 移交完整源码。
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => navigateTo('labs')}
                        className="inline-flex items-center gap-3 px-6 py-4 rounded-full bg-ink text-alabaster text-[16px] leading-none font-medium pill-btn"
                      >
                        <span>探索自研产品与代表作</span>
                        <CircleArrow />
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>

          {/* 4. PRODUCTS & WORLD BUILDERS：#111111 全宽暗色不对称 Bento 产品与案例展区 */}
          <section id="products" className="bg-nightBand text-alabaster py-20 lg:py-28 px-6 lg:px-10 scroll-mt-20">
            <div className="max-w-screen-2xl mx-auto space-y-12 lg:space-y-14">
              <Reveal>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                  <div className="max-w-2xl space-y-4">
                    <h2 className="font-heading text-[40px] sm:text-[54px] lg:text-[64px] leading-[1.15] tracking-[-0.04em] text-alabaster">
                      产品与工程代表作
                    </h2>
                    <p className="text-[16px] lg:text-[20px] text-alabaster/90 leading-[1.56]">
                      浏览衍川自研旗舰工具与企业交付案例，了解我们如何把前沿 AI 与现代架构带入真实生产场景。
                    </p>
                  </div>

                  {/* 分类筛选胶囊 */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      ['all', '全部作品'],
                      ['flagship', '已上线自研产品'],
                      ['agentic', '智能体与 MCP'],
                      ['enterprise', '行业软件与收费系统'],
                    ].map(([key, label]) => {
                      const active = productFilter === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setProductFilter(key)}
                          className={`px-4 py-2 rounded-full text-[13px] font-medium transition-colors ${
                            active
                              ? 'bg-alabaster text-ink'
                              : 'bg-white/12 text-alabaster/80 hover:bg-white/20 hover:text-alabaster'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </Reveal>

              {/* 1:1 World Labs /labs 12 栏不对称 Bento 网格（5/3/4 与 3/5/4 节奏） */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-6">
                {filteredProducts.map((prod) => (
                  <ProductBentoCard
                    key={prod.id}
                    product={prod}
                    onSelect={setActiveProduct}
                    className={
                      productFilter === 'all' ? prod.colSpan : 'xl:col-span-4'
                    }
                  />
                ))}
              </div>

              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => navigateTo('labs')}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-alabaster text-ink text-[16px] leading-none font-medium pill-btn"
                >
                  <span>进入完整作品陈列室</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </section>

          {/* 5. RESEARCH & INSIGHTS：1:1 顶部 192px 白底渐隐融入插画的三联卡 */}
          <section id="insights" className="px-6 lg:px-10 scroll-mt-24">
            <div className="max-w-screen-2xl mx-auto space-y-12 lg:space-y-16">
              <Reveal>
                <h2 className="font-heading text-[40px] sm:text-[54px] lg:text-[64px] leading-[1.15] tracking-[-0.04em] text-ink text-center">
                  研究与工程洞察
                </h2>
              </Reveal>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {PRACTICE_INSIGHTS.map((post, idx) => (
                  <Reveal key={post.title} delay={idx * 80}>
                    <article
                      onClick={() => {
                        if (post.href) {
                          window.open(post.href, '_blank', 'noopener,noreferrer');
                        } else {
                          handleConsultTarget('', post.title);
                        }
                      }}
                      className="group cursor-pointer rounded-2xl bg-white shadow-editorial overflow-hidden flex flex-col justify-between h-full"
                    >
                      <div className="p-7 pb-3 space-y-2.5 bg-white relative z-10">
                        <div className="text-[14px] text-mist">{post.date}</div>
                        <h3 className="text-[20px] lg:text-[24px] font-medium text-ink leading-[1.24] line-clamp-1">
                          {post.title}
                        </h3>
                        <p className="text-[16px] text-mist leading-[1.55] line-clamp-2">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={post.art}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-1000"
                        />
                        <div
                          className="pointer-events-none absolute inset-x-0 top-0 h-44"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.85) 28%, rgba(255,255,255,0.32) 68%, rgba(255,255,255,0) 100%)',
                          }}
                        />
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              <div className="flex justify-center pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-3 px-6 py-4 rounded-full bg-ink text-alabaster text-[16px] leading-none font-medium pill-btn"
                >
                  <span>预约技术团队交流</span>
                  <CircleArrow />
                </a>
              </div>
            </div>
          </section>

          {/* 6. CONTACT：企业微信群线索归集工作室 */}
          <section id="contact" className="px-6 lg:px-10 scroll-mt-24">
            <div className="max-w-screen-2xl mx-auto">
              <Reveal>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  <div className="lg:col-span-5 space-y-6">
                    <h2 className="font-heading text-[38px] sm:text-[52px] leading-[1.15] tracking-[-0.035em] text-ink">
                      聊聊你的产品
                      <br />
                      或研发需求
                    </h2>
                    <p className="text-[16px] lg:text-[19px] text-mist leading-[1.65] max-w-md">
                      {SITE_CONFIG.legalName}立足广州，服务全国及出海团队。表单提交后将实时推送至企业微信核心项目群，1 个工作日内对接初步方案与周期评估。
                    </p>

                    <div className="pt-6 border-t border-ink/10 space-y-2 text-[14px] text-slateNav">
                      <div className="font-mono text-mist tabular-nums">
                        {SITE_CONFIG.city} · {SITE_CONFIG.coordinates} · {clockStr}
                      </div>
                      {SITE_CONFIG.contactEmail ? (
                        <div className="flex items-center gap-3 pt-2">
                          <span className="font-mono text-ink">{SITE_CONFIG.contactEmail}</span>
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-ink/15 text-[12px] text-ink hover:bg-alabaster"
                          >
                            <Copy size={14} strokeWidth={1.5} />
                            <span>复制</span>
                          </button>
                        </div>
                      ) : (
                        <p className="text-[14px] text-mist">
                          请通过右侧表单留下联系方式，技术负责人将直接与您联系。
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-7 rounded-2xl bg-white shadow-editorial p-7 sm:p-10 lg:p-12">
                    {receipt ? (
                      <div className="py-6 space-y-6">
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cerulean/10 text-cerulean text-[12px] font-mono">
                          <Check size={15} strokeWidth={1.8} />
                          <span>已送达企业微信项目群 · {receipt.leadId}</span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-heading text-[28px] text-ink">感谢您的信任</h3>
                          <p className="text-[15px] text-slateNav leading-relaxed">{receipt.text}</p>
                        </div>

                        <div className="rounded-xl bg-alabaster p-5 space-y-2 text-[13px] font-mono text-slateNav">
                          <div className="flex justify-between gap-4">
                            <span className="text-mist">咨询单号</span>
                            <span className="text-ink font-medium">{receipt.leadId}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-mist">需求方向</span>
                            <span className="text-ink">{receipt.category}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-mist">联系人</span>
                            <span className="text-ink">
                              {receipt.name} · {receipt.contact}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setReceipt(null)}
                          className="px-6 py-3.5 rounded-full bg-ink text-alabaster text-[14px] font-medium pill-btn"
                        >
                          继续提交新需求
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                        <input
                          type="text"
                          name="website"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                          className="hidden"
                          aria-hidden="true"
                        />

                        <div className="space-y-2.5">
                          <span className="block text-[13px] font-medium text-slateNav">
                            需求方向（可选）
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {INQUIRY_CATEGORIES.map((cat) => {
                              const active = selectedCategory === cat;
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => setSelectedCategory(active ? '' : cat)}
                                  className={`px-3.5 py-2 rounded-full text-[13px] transition-colors ${
                                    active
                                      ? 'bg-ink text-alabaster font-medium'
                                      : 'bg-alabaster text-slateNav hover:text-ink'
                                  }`}
                                >
                                  {cat}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label htmlFor="input-name" className="block text-[13px] font-medium text-ink">
                              您的称呼 *
                            </label>
                            <input
                              id="input-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="例如：苏先生"
                              className="w-full px-4 py-3.5 rounded-xl bg-alabaster border border-ink/10 text-[15px] text-ink placeholder:text-mist focus:outline-none focus:border-cerulean transition-colors"
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="input-contact" className="block text-[13px] font-medium text-ink">
                              联系方式 *
                            </label>
                            <input
                              id="input-contact"
                              type="text"
                              value={contact}
                              onChange={(e) => setContact(e.target.value)}
                              placeholder="微信、手机或邮箱"
                              className="w-full px-4 py-3.5 rounded-xl bg-alabaster border border-ink/10 text-[15px] text-ink placeholder:text-mist focus:outline-none focus:border-cerulean transition-colors"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label htmlFor="input-message" className="block text-[13px] font-medium text-ink">
                            项目简述 *
                          </label>
                          <textarea
                            id="input-message"
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="简要说明产品方向、目标平台或预计上线时间"
                            className="w-full px-4 py-3.5 rounded-xl bg-alabaster border border-ink/10 text-[15px] text-ink placeholder:text-mist focus:outline-none focus:border-cerulean transition-colors resize-none leading-relaxed"
                          />
                        </div>

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                          <p className="text-[13px] text-mist">
                            提交即同意
                            <button
                              type="button"
                              onClick={() => setLegalDoc('privacy')}
                              className="text-slateNav hover:text-ink underline underline-offset-4 mx-1"
                            >
                              隐私政策
                            </button>
                            与
                            <button
                              type="button"
                              onClick={() => setLegalDoc('terms')}
                              className="text-slateNav hover:text-ink underline underline-offset-4 ml-1"
                            >
                              用户协议
                            </button>
                          </p>

                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-ink text-alabaster disabled:opacity-60 text-[16px] leading-none font-medium pill-btn"
                          >
                            <span>{submitting ? '正在发送…' : '发送需求意向'}</span>
                            <CircleArrow />
                          </button>
                        </div>

                        {feedback && (
                          <div
                            className={`rounded-xl p-4 text-[14px] ${
                              feedback.type === 'error'
                                ? 'bg-rose-50 border border-rose-200 text-rose-800'
                                : 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                            }`}
                          >
                            {feedback.text}
                          </div>
                        )}
                      </form>
                    )}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>
      )}

      {/* 7. FOOTER：1:1 World Labs #2A679C 群青蓝巨幅双行标题叠合透明 Alpha 水晶球山川版画 */}
      <footer className="mt-24 lg:mt-32 px-6 lg:px-10 pb-6">
        <div className="max-w-screen-2xl mx-auto">
          <div className="relative rounded-2xl bg-cerulean text-alabaster overflow-hidden min-h-[580px] sm:min-h-[680px] lg:min-h-[784px] flex flex-col justify-between pt-14 sm:pt-20">
            {/* 巨幅双行标题 + 悬浮在水晶球天际之上的深岩灰药丸按钮 */}
            <div className="relative z-20 px-6 text-center">
              <h2 className="font-heading text-[clamp(2.6rem,7.2vw,6.8rem)] leading-[1.08] tracking-[-0.04em] text-alabaster">
                <span className="block">与衍川共筑</span>
                <span className="block">智能原生未来</span>
              </h2>
              <div className="mt-8 sm:mt-10">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'contact')}
                  className="inline-flex items-center gap-3 px-12 sm:px-16 py-4 sm:py-5 rounded-full bg-ink text-alabaster text-[16px] leading-none font-medium pill-btn shadow-lg"
                >
                  <span>开启合作沟通</span>
                  <CircleArrow />
                </button>
              </div>
            </div>

            {/* 左侧垂直导航列（1:1 复刻位置） */}
            <nav
              aria-label="页脚导航"
              className="hidden lg:flex flex-col gap-4 absolute left-10 top-64 z-20 text-[16px] leading-none text-alabaster"
            >
              <button
                type="button"
                onClick={() => navigateTo('home', 'manifesto')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                关于衍川
              </button>
              <button
                type="button"
                onClick={() => navigateTo('labs')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                产品与案例
              </button>
              <button
                type="button"
                onClick={() => navigateTo('home', 'capabilities')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                核心能力
              </button>
              <button
                type="button"
                onClick={() => navigateTo('home', 'insights')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                研究与洞察
              </button>
              <a
                href="https://veynod.com/zh/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-left hover:opacity-75 transition-opacity"
              >
                Veynod ↗
              </a>
              <a
                href="https://sheetos.cn/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-left hover:opacity-75 transition-opacity"
              >
                士恒钣金 ↗
              </a>
              <button
                type="button"
                onClick={() => navigateTo('home', 'contact')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                联系合作
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                用户协议
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="text-left hover:opacity-75 transition-opacity"
              >
                隐私政策
              </button>
            </nav>

            {/* 底部 100% 透明 Alpha 水晶球山川版画（负上边距与大标题及按钮自然叠合，彻底零接缝） */}
            <div className="relative z-10 -mt-12 sm:-mt-20 lg:-mt-28 w-full max-w-[1160px] mx-auto pointer-events-none select-none">
              <img
                src="/art/footer-orb-alpha.webp"
                alt="衍川水晶球山川版画"
                className="w-full h-auto block object-contain"
              />
            </div>
          </div>

          {/* 底部 80px 三栏合规栏 */}
          <div className="min-h-[80px] py-4 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 text-[12px] tracking-[0.06em] uppercase text-slateNav">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2.5 justify-self-start"
            >
              <BrandLogo size={26} />
              <span className="text-[16px] font-medium tracking-[-0.02em] normal-case text-ink">
                {SITE_CONFIG.brandCn}
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-mist">
              <span>
                © {SITE_CONFIG.copyrightYear} {SITE_CONFIG.legalName} · {SITE_CONFIG.brandEn}
              </span>
              {SITE_CONFIG.icpNumber ? (
                <a
                  href={SITE_CONFIG.icpUrl || 'https://beian.miit.gov.cn/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono hover:text-ink transition-colors"
                >
                  {SITE_CONFIG.icpNumber}
                </a>
              ) : null}
              {SITE_CONFIG.policeRecord ? (
                <a
                  href={SITE_CONFIG.policeUrl || 'https://beian.mps.gov.cn/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono hover:text-ink transition-colors"
                >
                  {SITE_CONFIG.policeRecord}
                </a>
              ) : null}
            </div>

            <div className="flex items-center gap-5 md:justify-self-end normal-case text-[13px]">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-ink transition-colors"
              >
                隐私政策
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-ink transition-colors"
              >
                用户协议
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1 hover:text-ink transition-colors"
              >
                <span>顶部</span>
                <IconBox icon={ArrowUp} />
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onConsult={(prod) =>
          handleConsultTarget(prod.inquiryCategory, prod.title?.split('：')[0] || prod.title)
        }
      />

      <LegalModal docKey={legalDoc} onClose={() => setLegalDoc(null)} />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-ink text-alabaster shadow-lg text-[13px] font-medium">
          {toast}
        </div>
      )}
    </div>
  );
}
