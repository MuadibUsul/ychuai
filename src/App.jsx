import React, { useState, useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ChevronRight, Copy, Menu, X } from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import LegalModal from './components/LegalModal';
import { SITE_CONFIG, WORKSPACE_ITEMS, PLANNING_PILLS, AGENT_DEMOS } from './data/siteData';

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

export default function App() {
  const [clockStr, setClockStr] = useState(formatShanghaiTime);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeWsId, setActiveWsId] = useState(WORKSPACE_ITEMS[0].id);
  const [activePlanId, setActivePlanId] = useState(PLANNING_PILLS[0].id);
  const [activeAgentDemo, setActiveAgentDemo] = useState('rag');
  const [legalDoc, setLegalDoc] = useState(null);
  const [toast, setToast] = useState('');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const heroImgRef = useRef(null);
  const contactApiUrl = import.meta.env.VITE_CONTACT_API_URL || '/api/contact';

  useEffect(() => {
    const timer = setInterval(() => setClockStr(formatShanghaiTime()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
          setProgress(Math.min(100, Math.max(0, (y / docH) * 100)));
          if (heroImgRef.current && y < 900) {
            heroImgRef.current.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(${(1 + y * 0.00018).toFixed(4)})`;
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setFeedback({ type: 'error', text: '请完整填写称呼、联系方式与项目简述。' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(contactApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          message: message.trim(),
        }),
      });
      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) {
        const fallback = res.status === 503 || res.status === 404
          ? '表单通道尚未接通，请稍后再试。'
          : '提交失败，请稍后重试。';
        setFeedback({ type: 'error', text: data.message || data.error || fallback });
        return;
      }
      setFeedback({ type: 'success', text: data.message || '已提交，我们将尽快与您联系。' });
      showToast('提交成功');
      setName('');
      setContact('');
      setMessage('');
    } catch {
      setFeedback({ type: 'error', text: '网络异常，表单未能送达。请检查网络后重试。' });
    } finally {
      setSubmitting(false);
    }
  };

  const currentWs = WORKSPACE_ITEMS.find((i) => i.id === activeWsId) || WORKSPACE_ITEMS[0];
  const currentPlan = PLANNING_PILLS.find((p) => p.id === activePlanId) || PLANNING_PILLS[0];
  const currentAgentMsgs = AGENT_DEMOS[activeAgentDemo] || AGENT_DEMOS.rag;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="fixed top-0 inset-x-0 z-40 editorial-nav">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <a href="#home" className="flex items-center gap-2.5 shrink-0">
            <BrandLogo size={28} />
            <div className="flex flex-col leading-none">
              <span className="text-[14px] font-medium tracking-tight text-ink">{SITE_CONFIG.brandCn}</span>
              <span className="text-[8px] font-mono tracking-[0.16em] text-inkDim mt-0.5 uppercase">{SITE_CONFIG.brandEn}</span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[13px] text-inkSub">
            <a href="#workspace" className="hover:text-ink transition-colors">工作流</a>
            <a href="#pillars" className="hover:text-ink transition-colors">核心理念</a>
            <a href="#planning" className="hover:text-ink transition-colors">产品与定制</a>
            <a href="#ai-agents" className="hover:text-ink transition-colors">AI 自动化</a>
            <a href="#ship" className="hover:text-ink transition-colors">交付标准</a>
          </nav>

          <div className="flex items-center gap-3">
            <a href="#contact" className="hidden sm:inline text-[13px] text-inkSub hover:text-ink transition-colors">联系我们</a>
            <a href="#contact" className="bg-ink text-ivory hover:bg-[#2d2c29] transition-colors text-xs font-medium px-3.5 py-1.5 rounded-lg">预约沟通</a>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} className="md:hidden p-1.5 text-inkSub hover:text-ink" aria-label="切换菜单">
              {menuOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
            </button>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-[1.5px] bg-clay transition-[width] duration-75" style={{ width: `${progress}%` }} />
        {menuOpen && (
          <div className="md:hidden border-t border-black/[0.1] bg-paper px-6 py-4 flex flex-col gap-2 text-sm text-inkSub">
            {[['#workspace', '工作流'], ['#pillars', '核心理念'], ['#planning', '产品与定制'], ['#ai-agents', 'AI 自动化'], ['#ship', '交付标准'], ['#contact', '联系合作']].map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="py-2 hover:text-ink">{label}</a>
            ))}
          </div>
        )}
      </header>

      <main>
        <section id="home" className="relative pt-14 overflow-hidden bg-paper">
          <div className="relative min-h-[76vh] flex items-center overflow-hidden">
            <div className="absolute inset-0 z-0 overflow-hidden">
              <picture className="block w-full h-full">
                <source srcSet="/hero-sculpture.webp" type="image/webp" />
                <img ref={heroImgRef} src="/hero-sculpture.jpg" alt="衍川科技洞石、板岩与磨砂玻璃流线雕塑" className="w-full h-full object-cover object-right will-change-transform" fetchPriority="high" />
              </picture>
              <div className="absolute inset-0 bg-gradient-to-r from-[#F5F4F0] via-[#F5F4F0]/82 to-transparent lg:w-[66%]" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F5F4F0] to-transparent" />
            </div>
            <div className="relative z-10 max-w-6xl w-full mx-auto px-6 py-20 sm:py-28 hero-fade">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 text-xs text-inkSub mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-clay" />
                  <span className="font-medium text-ink">{SITE_CONFIG.legalName}</span>
                  <span className="text-black/20">/</span>
                  <span className="font-mono text-inkDim tabular-nums">{clockStr}</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl lg:text-[50px] font-semibold tracking-[-0.02em] leading-[1.2] text-ink">
                  以克制的工程美学<br />构建 AI 原生软件与移动应用
                </h1>
                <p className="mt-6 text-base sm:text-[18px] text-inkSub leading-[1.75] max-w-lg">
                  我们自研下一代 AI 效率工具，也为企业提供覆盖 App、小程序与智能体落地的全链路软件定制开发。
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-3.5">
                  <a href="#workspace" className="bg-ink text-ivory hover:bg-[#2d2c29] transition-colors inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium">
                    <span>探索产品与架构</span>
                    <ArrowDown className="w-4 h-4 stroke-[1.5]" />
                  </a>
                  <a href="#contact" className="bg-ivory/75 text-ink border border-black/[0.18] hover:bg-ivory hover:border-ink transition-colors inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium">
                    <span>预约项目沟通</span>
                    <ChevronRight className="w-4 h-4 stroke-[1.5]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="workspace" className="py-12 sm:py-20 px-6 bg-paper">
          <div className="max-w-6xl mx-auto">
            <div className="bg-ivory border border-black/[0.12] rounded-2xl shadow-[0_24px_64px_-28px_rgba(20,20,19,0.16)] overflow-hidden">
              <div className="px-4 py-2.5 bg-stoneBand/70 border-b border-black/[0.09] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
                  <span className="ml-2 font-mono text-inkDim">Yanchuan Workspace · AI 研发与交付系统</span>
                </div>
                <span className="font-mono text-[11px] text-clay">交互预览 · 点击左侧切换</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px] divide-y lg:divide-y-0 lg:divide-x divide-black/[0.08]">
                <div className="lg:col-span-3 p-4 bg-paper/60">
                  <div className="text-[11px] font-mono text-inkDim px-2.5 mb-2">工作区视图</div>
                  <div className="space-y-1">
                    {WORKSPACE_ITEMS.map((item) => {
                      const active = item.id === currentWs.id;
                      return (
                        <button key={item.id} type="button" onClick={() => setActiveWsId(item.id)} className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${active ? 'bg-stoneBand text-ink font-medium' : 'text-inkSub hover:bg-stoneBand/50 hover:text-ink'}`}>
                          <span className="flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-clay' : 'bg-inkDim/50'}`} />
                            <span>{item.sidebarLabel}</span>
                          </span>
                          <span className="font-mono text-[10px] text-inkDim">{item.code}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-6 p-6 bg-ivory flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-inkDim mb-3">
                      <span>{currentWs.code}</span>
                      <span className="tabular-nums">{currentWs.index}</span>
                    </div>
                    <h2 className="text-xl font-semibold text-ink tracking-tight">{currentWs.title}</h2>
                    <p className="mt-2.5 text-sm text-inkSub leading-relaxed">{currentWs.desc}</p>
                    <div className="mt-6 pt-5 border-t border-black/[0.08]">
                      <div className="text-xs font-medium text-inkDim mb-3">执行与协同记录</div>
                      <div className="space-y-3 text-xs">
                        {currentWs.activity.map((a, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <span className={`mt-1 w-1.5 h-1.5 rounded-full ${a.actor.includes('Agent') ? 'bg-clay' : 'bg-ink/40'} shrink-0`} />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-ink">{a.actor}</span>
                                <span className="font-mono text-[10px] text-inkDim">{a.time}</span>
                              </div>
                              <p className="text-inkSub mt-0.5 leading-relaxed">{a.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-black/[0.08] flex items-center justify-between text-xs">
                    <span className="text-inkDim">由衍川工程团队与 AI Agent 协同推进</span>
                    <button type="button" onClick={() => { setMessage(`您好，我想咨询【${currentWs.sidebarLabel}】方向的合作方案。`); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-clay hover:text-clayDark font-medium inline-flex items-center gap-1">
                      <span>咨询同类方案</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3 p-5 bg-paper/45">
                  <div className="text-[11px] font-mono text-inkDim mb-4">属性 · Properties</div>
                  <div className="space-y-3.5 text-xs">
                    {currentWs.props.map((p) => (
                      <div key={p.k} className="flex flex-col gap-1 pb-3 border-b border-black/[0.06] last:border-0">
                        <span className="text-[11px] text-inkDim">{p.k}</span>
                        <span className="text-xs font-medium text-ink">{p.v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pillars" className="py-20 sm:py-28 px-6 border-t border-black/[0.08] bg-paper">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
              <div className="lg:col-span-6">
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink leading-tight">面向 AI 时代的新一代<br />软件工程团队</h2>
              </div>
              <div className="lg:col-span-6">
                <p className="text-sm sm:text-base text-inkSub leading-[1.8]">衍川科技以自研产品沉淀底层工程规范，将大模型工作流、移动原生体验与高可靠系统架构融为一体，为客户与用户交付经得起长期使用的软件。</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { fig: 'Fig 0.1', title: '自研产品思维', desc: '以独立产品团队的克制标准打磨每一个交互细节，而非堆砌冗余功能的模板外包。' },
                { fig: 'Fig 0.2', title: '智能体原生驱动', desc: '围绕人机协同与多智能体编排设计架构，从知识检索到任务执行全链路可观测。' },
                { fig: 'Fig 0.3', title: '确定性高速交付', desc: '小团队核心研发直连，每周同步可运行测试版，常规 MVP 4–8 周上线并完整移交源码。' },
              ].map((item) => (
                <div key={item.fig} className="paper-card rounded-2xl p-6">
                  <div className="text-[11px] font-mono text-clay mb-2">{item.fig}</div>
                  <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2.5 text-xs text-inkSub leading-[1.8]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="planning" className="py-20 sm:py-28 px-6 border-t border-black/[0.08] bg-stoneBand/55">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="text-xs font-mono text-clay font-medium mb-3">01 · 产品与定制规划</div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink leading-tight">从想法到上线，<br />每一步清晰可控</h2>
              <p className="mt-4 text-sm sm:text-base text-inkSub leading-[1.8]">无论是从 0 到 1 打造消费级 AI 移动 App、微信小程序，还是重构企业级 Web SaaS 系统，我们都以透明里程碑推进。</p>
              <div className="mt-7 flex flex-wrap gap-2">
                {PLANNING_PILLS.map((p) => (
                  <button key={p.id} type="button" onClick={() => setActivePlanId(p.id)} className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${p.id === currentPlan.id ? 'bg-ink text-ivory' : 'bg-ivory border border-black/[0.1] text-inkSub hover:text-ink'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 bg-ivory border border-black/[0.12] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono text-inkDim pb-4 border-b border-black/[0.08]">
                <span>交付路线图 · Roadmap</span>
                <span className="text-clay font-medium">{currentPlan.note}</span>
              </div>
              <div className="grid grid-cols-4 text-[11px] font-mono text-inkDim py-3 border-b border-black/[0.06]">
                <span>第 1–2 周</span><span>第 3–4 周</span><span>第 5–6 周</span><span>第 7–8 周</span>
              </div>
              <div className="py-5 space-y-4 text-xs">
                {currentPlan.bars.map((b) => (
                  <div key={b.name} className="relative h-9 bg-paper rounded-lg border border-black/[0.06] flex items-center">
                    <div className={`absolute h-7 rounded-md px-3 flex items-center text-[11px] font-medium truncate ${b.tone}`} style={{ left: b.left, width: b.width }}>{b.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="ai-agents" className="py-20 sm:py-28 px-6 border-t border-black/[0.08] bg-paper">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1 bg-ivory border border-black/[0.12] rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-3 bg-stoneBand/65 border-b border-black/[0.08] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-ink"><span className="w-2 h-2 rounded-full bg-clay" /><span>Yanchuan Agent</span></div>
                <div className="flex items-center gap-1">
                  {[['rag', '知识库检索'], ['mobile', '端侧协同']].map(([k, label]) => (
                    <button key={k} type="button" onClick={() => setActiveAgentDemo(k)} className={`px-2.5 py-1 rounded-md text-[11px] ${activeAgentDemo === k ? 'bg-ink text-ivory' : 'text-inkSub hover:text-ink'}`}>{label}</button>
                  ))}
                </div>
              </div>
              <div className="p-6 space-y-4 text-sm">
                {currentAgentMsgs.map((m, i) => (
                  <div key={i} className={`rounded-xl p-4 ${m.isAgent ? 'bg-paper border border-black/[0.09]' : 'bg-stoneBand/50 border border-black/[0.06]'}`}>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-ink">{m.role}</span>
                      <span className={`font-mono text-[11px] ${m.isAgent ? 'text-clay' : 'text-inkDim'}`}>{m.badge}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-inkSub leading-relaxed">{m.text}</p>
                    {m.items && <ul className="mt-3 space-y-1.5 text-xs font-mono text-ink">{m.items.map((it) => <li key={it} className="px-2.5 py-1.5 rounded bg-ivory border border-black/[0.07]">{it}</li>)}</ul>}
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="text-xs font-mono text-clay font-medium mb-3">02 · AI 与自动化</div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink leading-tight">把大模型沉淀为<br />可靠的生产力组件</h2>
              <p className="mt-4 text-sm sm:text-base text-inkSub leading-[1.8]">灵活对接 DeepSeek、通义千问等国内合规大模型及企业私有化部署，构建带来源溯源的 RAG 检索、多智能体编排与自动化提示词评测。</p>
            </div>
          </div>
        </section>

        <section id="ship" className="py-20 sm:py-28 px-6 border-t border-black/[0.08] bg-stoneBand/55">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="text-xs font-mono text-clay font-medium mb-3">03 · 构建、评审与移交</div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink leading-tight">干净的代码质量，<br />100% 源码完整移交</h2>
              <p className="mt-4 text-sm sm:text-base text-inkSub leading-[1.8]">所有定制项目均按现代工程标准交付：清晰组件结构、自动化测试、Docker 容器化部署脚本，并协助 App Store、主流安卓商店及微信小程序合规过审。</p>
            </div>
            <div className="lg:col-span-7 bg-ivory border border-black/[0.12] rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-3 bg-stoneBand/65 border-b border-black/[0.08] flex items-center justify-between text-xs font-mono">
                <span className="text-ink">src/services/modelGateway.ts</span>
                <span className="text-emerald-700 bg-emerald-700/10 px-2 py-0.5 rounded">Ready to Ship · v1.4</span>
              </div>
              <div className="p-5 font-mono text-xs leading-relaxed overflow-x-auto bg-ivory space-y-1">
                <div className="text-inkDim">1  import &#123; createRouter, withAuditLog &#125; from '@yanchuan/ai-core';</div>
                <div className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-800">- 3  const client = singleModelClient(process.env.API_KEY);</div>
                <div className="px-2 py-0.5 rounded bg-emerald-600/10 text-emerald-900">+ 3  export const gateway = createRouter(&#123; primary: 'deepseek-chat', fallback: 'qwen-max' &#125;);</div>
                <div className="text-inkDim">4  export const runAgent = withAuditLog(gateway);</div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="py-20 sm:py-28 px-6 border-t border-black/[0.08] bg-paper">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="text-xs font-mono text-clay font-medium mb-3">联系合作</div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink leading-snug">聊聊你的产品或研发需求</h2>
              <p className="mt-4 text-sm sm:text-base text-inkSub leading-[1.8]">
                {SITE_CONFIG.legalName}立足广州，服务全国及出海团队。
                {SITE_CONFIG.contactEmail
                  ? '发邮件或在右侧留下简要背景，1 个工作日内与您对接初步方案与周期评估。'
                  : '请在右侧留下简要背景，1 个工作日内与您对接初步方案与周期评估。'}
              </p>
              <div className="mt-8 pt-6 border-t border-black/[0.1]">
                {SITE_CONFIG.contactEmail ? (
                  <>
                    <div className="text-xs text-inkDim mb-2">商务与产品联系邮箱</div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-mono font-medium text-ink truncate">{SITE_CONFIG.contactEmail}</span>
                      <button type="button" onClick={handleCopyEmail} className="bg-ivory/75 text-ink border border-black/[0.18] hover:bg-ivory hover:border-ink px-3.5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 shrink-0">
                        <Copy className="w-3.5 h-3.5 stroke-[1.5]" /><span>复制</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-inkDim mb-2">商务与产品联系</div>
                    <p className="text-sm text-inkSub leading-relaxed">对外邮箱确认后将在此公布。当前请通过右侧表单留下联系方式，我们将尽快回复。</p>
                  </>
                )}
              </div>
            </div>
            <div className="lg:col-span-7 paper-card rounded-2xl p-7 sm:p-9">
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="input-name" className="block text-xs font-medium text-ink mb-2">您的称呼</label>
                    <input id="input-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：陈先生" className="w-full px-4 py-2.5 rounded-xl bg-paper border border-black/[0.14] text-sm text-ink focus:outline-none focus:border-clay" />
                  </div>
                  <div>
                    <label htmlFor="input-contact" className="block text-xs font-medium text-ink mb-2">联系方式</label>
                    <input id="input-contact" type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="微信、手机或邮箱" className="w-full px-4 py-2.5 rounded-xl bg-paper border border-black/[0.14] text-sm text-ink focus:outline-none focus:border-clay" />
                  </div>
                </div>
                <div>
                  <label htmlFor="input-message" className="block text-xs font-medium text-ink mb-2">项目简述</label>
                  <textarea id="input-message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="简要说明产品方向、目标平台或预计上线时间" className="w-full px-4 py-2.5 rounded-xl bg-paper border border-black/[0.14] text-sm text-ink focus:outline-none focus:border-clay resize-none" />
                </div>
                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-inkDim">
                    提交即同意
                    <button type="button" onClick={() => setLegalDoc('privacy')} className="text-inkSub hover:text-ink underline mx-1">隐私政策</button>
                    与
                    <button type="button" onClick={() => setLegalDoc('terms')} className="text-inkSub hover:text-ink underline ml-1">用户协议</button>
                  </p>
                  <button type="submit" disabled={submitting} className="bg-clay hover:bg-clayDark disabled:opacity-60 disabled:pointer-events-none text-ivory px-6 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-2">
                    <span>{submitting ? '正在提交…' : '发送需求意向'}</span><ArrowRight className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
                {feedback && (
                  <div className={`rounded-xl p-3.5 text-xs ${feedback.type === 'error' ? 'bg-rose-50 border border-rose-200 text-rose-800' : 'bg-emerald-50 border border-emerald-200 text-emerald-900'}`}>
                    {feedback.text}
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/[0.1] bg-stoneBand/75">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 border-b border-black/[0.09]">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={24} />
              <span className="text-sm font-medium text-ink">{SITE_CONFIG.brandCn}</span>
              <span className="text-[11px] font-mono text-inkDim">{SITE_CONFIG.brandEn}</span>
            </div>
            <div className="text-xs font-mono text-inkDim tabular-nums">广州 · {SITE_CONFIG.coordinates} · {clockStr}</div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-inkDim">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="text-inkSub">© {SITE_CONFIG.copyrightYear} {SITE_CONFIG.legalName}</span>
              {SITE_CONFIG.icpNumber ? (
                <a href={SITE_CONFIG.icpUrl || 'https://beian.miit.gov.cn/'} target="_blank" rel="noopener noreferrer" className="font-mono text-inkSub hover:text-clay">
                  {SITE_CONFIG.icpNumber}
                </a>
              ) : null}
              {SITE_CONFIG.policeRecord ? (
                <a href={SITE_CONFIG.policeUrl || 'https://beian.mps.gov.cn/'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-mono text-inkSub hover:text-clay">
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="9" fill="#1a3a8a" />
                    <path fill="#f2d15c" d="M10 3.2 11.6 7h4.1l-3.3 2.5 1.3 3.9L10 11.2 6.3 13.4l1.3-3.9L4.3 7h4.1L10 3.2Z" />
                  </svg>
                  <span>{SITE_CONFIG.policeRecord}</span>
                </a>
              ) : null}
              <button type="button" onClick={() => setLegalDoc('privacy')} className="hover:text-ink">隐私政策</button>
              <button type="button" onClick={() => setLegalDoc('terms')} className="hover:text-ink">用户协议</button>
            </div>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1 text-inkSub hover:text-ink shrink-0">
              <span>返回顶部</span><ArrowUp className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </footer>

      <LegalModal docKey={legalDoc} onClose={() => setLegalDoc(null)} />
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-full bg-ink text-ivory shadow-xl text-xs flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-clay" /><span>{toast}</span>
        </div>
      )}
    </div>
  );
}
