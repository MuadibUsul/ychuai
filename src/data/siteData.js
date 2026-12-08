export const SITE_CONFIG = {
  legalName: '广州衍川科技有限公司',
  brandCn: '衍川科技',
  brandEn: 'YANCHUAN TECHNOLOGY',
  city: '中国 · 广州',
  coordinates: '23°07′44″N 113°15′51″E',
  // 对外邮箱尚未确认，保持为空。确认前不要填写占位地址。
  contactEmail: '',
  // ychuai.cn 网站 ICP 备案号
  icpNumber: '粤ICP备2026191603号-2',
  icpUrl: 'https://beian.miit.gov.cn/',
  // 公安联网备案号未确认，保持为空；有号后再填写并展示。
  policeRecord: '',
  policeUrl: '',
  // 法律文档生效日期未确认，为空时展示「待上线确认」。
  legalEffectiveDate: '',
  copyrightYear: '2026',
};

const legalSub = SITE_CONFIG.legalEffectiveDate
  ? `广州衍川科技有限公司 · 生效日期：${SITE_CONFIG.legalEffectiveDate}`
  : '广州衍川科技有限公司 · 生效日期：待上线确认';

// 首页第 2 幕：1:1 对标 World Labs "From pixels to worlds" 5 项风琴能力与自研底座
export const WORKSPACE_ITEMS = [
  {
    id: 'veynod',
    sidebarLabel: 'Veynod 多智能体控制平面',
    enTag: 'VEYNOD.COM · MCP CONTROL PLANE',
    liveUrl: 'https://veynod.com/zh/',
    ctaBadge: '打开 Veynod',
    title: '多 Agent 团队的共享黑板，跨运行时的 MCP 控制平面',
    desc: '一行 npx veynod 命令让 Claude Code、Cursor、Codex、Gemini CLI 等 37 种编程 Agent 共用同一块持久化黑板：内置 114 个 MCP 原语、版本化记忆溯源、任务租约自动接力与高风险人工审批门禁。',
    metrics: [
      { label: 'MCP 原语数量', value: '114 项' },
      { label: '增量同步载荷', value: '< 30%' },
    ],
    nodes: [
      { label: 'npx veynod', sub: '16+ MCP 客户端' },
      { label: '共享黑板', sub: '版本化记忆溯源' },
      { label: '任务租约', sub: '离线自动接力' },
      { label: '门禁与审批', sub: 'Human-in-Loop' },
    ],
    art: '/art/product-veynod.jpg',
  },
  {
    id: 'sheetos',
    sidebarLabel: 'SheetMetal OS 工业展开引擎',
    enTag: 'SHEETOS.CN · INDUSTRIAL GEOMETRY',
    liveUrl: 'https://sheetos.cn/',
    ctaBadge: '打开士恒钣金',
    title: '从工程参数到 1:1 激光切割生产文件的几何计算系统',
    desc: '面向石化管线、电力暖通与保温施工现场的自研工业软件（士恒钣金 v3.22）。内置弯头、三通、天方地圆、橘瓣封头等 7 大类 20 种构件，100% 本地离线解算并直接导出分层 DXF 生产文件。',
    metrics: [
      { label: '内置工业构件', value: '7 类 20 种' },
      { label: 'Android 极速包体', value: '501 KB' },
    ],
    nodes: [
      { label: '现场参数', sub: 'DN · 角度 · 板厚' },
      { label: '离线几何解算', sub: '100% 端侧运算' },
      { label: '三维与展开', sub: '分节下料站位表' },
      { label: '1:1 DXF 导出', sub: 'CUT / BEND 分层' },
    ],
    art: '/art/product-sheetmetal.jpg',
  },
  {
    id: 'agent-custom',
    sidebarLabel: '企业私有化智能体编排',
    enTag: 'ENTERPRISE AGENTIC WORKFLOW',
    ctaBadge: '获取方案',
    title: '企业私有知识库、混合 RAG 与多智能体业务落地',
    desc: '基于自研多智能体基础设施经验，为企业构建带逐句来源引用的混合向量检索（RAG）、DeepSeek / 通义千问多模型熔断路由与企业微信自动化协同工作流。',
    metrics: [
      { label: '召回引用准确率', value: '96.4%' },
      { label: '主备切换耗时', value: '< 180ms' },
    ],
    nodes: [
      { label: '私有语料治理', sub: 'PDF · 表格解析' },
      { label: '混合检索', sub: 'Vector + BM25' },
      { label: '多模型网关', sub: '熔断无感降级' },
      { label: '企微与审计', sub: '全链路留痕' },
    ],
    art: '/art/card-agent.jpg',
  },
  {
    id: 'mobile',
    sidebarLabel: '原生移动应用与小程序',
    enTag: 'NATIVE MOBILE & MINI-APPS',
    ctaBadge: '获取方案',
    title: '跨端高帧率移动 App、桌面端与微信小程序全链路研发',
    desc: '以自研软件极致包体与离线流畅度为基准，覆盖 iOS、Android、Windows 桌面端及微信小程序定制开发，兼顾弱网 Local-First 缓存与全渠道合规过审。',
    metrics: [
      { label: '冷启动首屏', value: '< 380ms' },
      { label: '典型 MVP 周期', value: '4–8 周' },
    ],
    nodes: [
      { label: 'iOS / 安卓', sub: '60fps Native' },
      { label: '微信小程序', sub: '分包 < 1.5MB' },
      { label: '端侧持久化', sub: 'Local-First' },
      { label: '全渠道上架', sub: '隐私合规核验' },
    ],
    art: '/art/card-mobile.jpg',
  },
  {
    id: 'enterprise',
    sidebarLabel: '业务中台与私有化 SaaS',
    enTag: 'SOVEREIGN SAAS & BILLING',
    ctaBadge: '获取方案',
    title: '现代 Web 业务系统、收费管理中台与私有云交付',
    desc: '从零打造高可靠门店收费结算系统、高并发经营管理后台及 B2B SaaS，支持阿里云、腾讯云及本地机房 Docker / K8s 容器化部署，100% 移交完整源码。',
    metrics: [
      { label: '源码与文档移交', value: '100%' },
      { label: '数据合规边界', value: '不出私域' },
    ],
    nodes: [
      { label: '多端工作台', sub: 'React / TS' },
      { label: '核心服务层', sub: 'Go / Python' },
      { label: '权限与对账', sub: 'RBAC / 审计' },
      { label: '私有化集群', sub: 'Docker / K8s' },
    ],
    art: '/art/card-saas.jpg',
  },
];

// 产品与工程代表作矩阵（前两项为衍川已正式上线运营的自研旗舰产品，后四项为企业级定制工程方向）
export const PRODUCTS_CATALOG = [
  {
    id: 'veynod',
    isLiveProduct: true,
    group: 'flagship',
    groupLabel: '已上线自研产品',
    title: 'Veynod：多 Agent 共享黑板与跨运行时 MCP 控制平面',
    tags: ['已上线 · VEYNOD.COM', '114 MCP PRIMITIVES', 'OPEN SOURCE + CLOUD'],
    colSpan: 'xl:col-span-6',
    summary:
      '一行 npx veynod 连接 Claude Code、Cursor、Codex 等 37 种编程 Agent 共用同一块黑板：版本化记忆、任务租约接力、质量门禁与人工审批。',
    details:
      'Veynod（veynod.com）是衍川团队面向全球开发者与 AI 工程团队推出的跨运行时多 Agent 协同基础设施，已收录于官方 MCP Registry 并在 GitHub 与 npm 开源发布。不同于绑定单一框架的进程内编排工具，Veynod 独立于具体 Agent 运行时之外：通过 114 个 MCP 原语与 Streamable HTTP / REST API，实现多机器后台 Runner 实时派单（< 1s 双向推送）、机器离线任务租约自动释放接力、增量上下文同步（载荷降低至 30% 以下）、跨工作区联邦握手以及高风险操作人工审批。',
    deliverables: [
      'npx veynod 一键自动配置 16+ MCP 客户端与后台守护服务',
      'The Loop 任务租约状态机（Needs you / In progress / In review / Merged）',
      '114 个注册 MCP 原语 + 跨空间联邦（Federation）与质量审计门禁',
    ],
    liveUrl: 'https://veynod.com/zh/',
    secondaryUrl: 'https://github.com/veynod/veynod',
    secondaryLabel: 'GitHub 仓库',
    art: '/art/product-veynod.jpg',
    uiShot: '/art/ui-veynod.webp',
    inquiryCategory: '多智能体与 MCP 基础设施定制',
  },
  {
    id: 'sheetos',
    isLiveProduct: true,
    group: 'flagship',
    groupLabel: '已上线自研产品',
    title: 'SheetMetal OS（士恒钣金）：从工程参数到 1:1 生产文件',
    tags: ['已上线 · SHEETOS.CN', '100% 离线几何解算', '1:1 DXF 激光下料'],
    colSpan: 'xl:col-span-6',
    summary:
      '面向石化、电力、暖通施工现场的参数化钣金展开与放样系统，内置 7 大类 20 种工业构件，直接导出分层激光切割 DXF 文件。',
    details:
      'SheetMetal OS · 士恒钣金（sheetos.cn，当前版本 v3.22.0）是广州衍川科技有限公司自研并独立运营的工业数字化几何软件，提供 Android 极速客户端（仅 501 KB）与 Windows x64 桌面端（2.2 MB）。彻底替代传统施工现场手工画线、算弧长与二次 CAD 描图，内置虾米腰分节弯头、保冷弯头、正/斜三通、同心/偏心大小头、天方地圆、橘瓣封头、阀门盒等 20 种核心构件。几何解算与展开图生成 100% 在本地离线完成，并按 CUT（切割）、BEND（折弯）、ROLL（滚压）工艺图层输出 1:1 生产级 DXF、SVG 与施工工单。',
    deliverables: [
      '覆盖弯头 / 三通 / 大小头 / 天方地圆 / 封头等 7 大类 20 种构件',
      '实时三维爆炸几何预览 + 100% 本地无网离线展开计算',
      '按激光切割工艺图层导出 1:1 DXF / SVG 生产文件（Android + Windows）',
    ],
    liveUrl: 'https://sheetos.cn/',
    secondaryUrl: 'https://sheetos.cn/download/',
    secondaryLabel: '下载客户端 v3.22',
    art: '/art/product-sheetmetal.jpg',
    uiShot: '/art/ui-sheetos.webp',
    inquiryCategory: '工业软件与参数化工具定制',
  },
  {
    id: 'smart-pos',
    group: 'enterprise',
    groupLabel: '企业定制方案',
    title: '餐饮与连锁门店收费结算及经营管理系统',
    tags: ['收费管理系统', '多端收银与实时对账'],
    colSpan: 'xl:col-span-4',
    summary: '面向餐厅、茶饮与实体门店定制的轻量化收费结算、桌台账单、扫码点单与日结财务对账中台。',
    details:
      '针对高频线下经营与收费管理场景深度架构：支持弱网断线暂存账单、微信/支付宝聚合收款、后厨档口分单打印、班次交接班核账与经营者移动端实时营收毛利看板。界面克制清晰，店员零培训上手，100% 移交源码。',
    deliverables: ['收银端 + 桌台扫码小程序 + 管理后台', '多门店权限分级与实时财务对账报表', '支持云服务器或私有化部署并移交源码'],
    art: '/art/product-pos.jpg',
    inquiryCategory: '收费 / 业务管理系统定制',
  },
  {
    id: 'enterprise-rag',
    group: 'agentic',
    groupLabel: '智能体定制',
    title: '企业私有知识库与多智能体业务自动化底座',
    tags: ['HYBRID RAG', '企业微信深度协同'],
    colSpan: 'xl:col-span-4',
    summary: '将 Veynod 级多智能体编排与溯源检索能力私有化部署至企业内网，打通工单、知识库与日常审批。',
    details:
      '面向对数据主权与回答准确性要求严苛的企业客户：支持复杂技术手册与财务表格解析、向量 + BM25 混合召回、DeepSeek / 通义千问等合规模型自动容灾路由，以及企业微信机器人实时消息推送与人工确认闭环。',
    deliverables: ['带原文页码高亮溯源的混合 RAG 引擎', '多模型熔断网关与全链路 Token 审计', '本地机房 / 专有云 Docker 一键部署'],
    art: '/art/card-agent.jpg',
    inquiryCategory: '企业 AI 智能体与私有化落地',
  },
  {
    id: 'native-mobile',
    group: 'enterprise',
    groupLabel: '移动与跨端工程',
    title: '高性能移动 App、桌面端与微信小程序定制',
    tags: ['iOS · ANDROID · WINDOWS', 'LOCAL-FIRST'],
    colSpan: 'xl:col-span-4',
    summary: '延续士恒钣金 501KB 极速包体与离线工程标准，从 0 到 1 交付 60fps 流畅交互的跨端商业应用。',
    details:
      '覆盖消费级 AI 原生应用、现场作业工具软件与品牌微信小程序全链路研发。内置端侧 SQLite / CRDT 本地优先存储、流式语音与多模态卡片渲染，全程护航 App Store、华为/小米应用市场及微信小程序隐私合规过审。',
    deliverables: ['iOS / Android / Windows / 微信小程序源码', '弱网离线可用架构与首屏 < 380ms 优化', '4–8 周透明里程碑交付与商店过审支持'],
    art: '/art/card-mobile.jpg',
    inquiryCategory: '移动 App 与小程序 MVP 开发',
  },
];

// /labs 专页章节（将已上线自研旗舰放在第一顺位！）
export const LABS_SECTIONS = [
  {
    id: 'flagship',
    railLabel: 'SHIPPED · 自研旗舰',
    eyebrow: 'LIVE IN PRODUCTION',
    title: '已上线自研产品',
    pills: ['VEYNOD.COM', 'SHEETOS.CN', 'GLOBAL & INDUSTRIAL'],
    lead: '衍川科技坚持做自己真正投入生产运营的产品——从全球开发者的多 Agent 控制平面 Veynod，到工业现场每天在用的士恒钣金 SheetMetal OS。',
    backdrop: '/art/product-veynod.jpg',
    items: ['veynod', 'sheetos'],
  },
  {
    id: 'agentic',
    railLabel: 'AGENTIC · 智能体工程',
    eyebrow: 'MULTI-AGENT & MCP',
    title: '智能体与协同底座',
    pills: ['MCP PROTOCOL', 'TRACEABLE RAG', 'HUMAN APPROVAL'],
    lead: '基于 Veynod 沉淀的跨运行时契约、租约接力与溯源架构，为企业定制可审计、不失控的智能体系统。',
    backdrop: '/art/card-agent.jpg',
    items: ['veynod', 'enterprise-rag'],
  },
  {
    id: 'enterprise',
    railLabel: 'SYSTEMS · 行业与跨端',
    eyebrow: 'INDUSTRIAL & BUSINESS',
    title: '行业软件与经营中台',
    pills: ['POS & BILLING', 'LOCAL-FIRST', '100% SOURCE CODE'],
    lead: '无论是餐饮门店实时收费系统、工业参数化工具还是多端商业应用，均以严苛工程标准 100% 移交源码资产。',
    backdrop: '/art/product-sheetmetal.jpg',
    items: ['sheetos', 'smart-pos', 'native-mobile'],
  },
];

export const PRACTICE_INSIGHTS = [
  {
    date: 'Veynod 架构手记',
    title: '为什么多 Agent 团队需要跨运行时的共享黑板与任务租约',
    excerpt: '探讨 Veynod 如何用 114 个 MCP 原语、租约过期自动接力与 30% 增量上下文同步解决多智能体协作失控难题。',
    art: '/art/product-veynod.jpg',
    href: 'https://veynod.com/zh/',
  },
  {
    date: 'SheetMetal OS 实践',
    title: '501 KB 安装包背后的端侧离线参数化几何展开引擎',
    excerpt: '在无网工业施工现场，如何将 20 种复杂管件曲面实时解算为分层 1:1 激光切割 DXF 生产文件。',
    art: '/art/product-sheetmetal.jpg',
    href: 'https://sheetos.cn/',
  },
  {
    date: '衍川交付标准',
    title: '以自研产品标准做企业定制：每周可见构建与 100% 源码移交',
    excerpt: '告别黑盒外包：核心架构师直连企业微信项目群，透明里程碑推进，无任何供应商锁定。',
    art: '/art/manifesto-arch.jpg',
  },
];

export const INQUIRY_CATEGORIES = [
  '收费 / 业务管理系统定制',
  '移动 App 与小程序 MVP',
  '企业 AI 智能体与 MCP 落地',
  '工业软件定制 / 自研产品合作',
];

export const LEGAL_DOCS = {
  privacy: {
    title: '隐私政策（官网预留模板）',
    sub: legalSub,
    paragraphs: [
      '广州衍川科技有限公司（简称“衍川科技”或“我们”）高度重视您的个人信息与隐私保护。本政策依据《中华人民共和国个人信息保护法》《中华人民共和国网络安全法》等相关法律法规框架拟定。',
      '一、信息收集：当您通过官网表单提交咨询或发送邮件时，我们仅收集您主动填写的称呼、联系方式、需求方向及项目简述，用于沟通合作事宜。本官网不强制要求注册登录。',
      '二、信息使用与存储：您的联系信息仅用于商务与技术咨询回复，通过加密通道归集至我司内部企业微信项目群，未经明确同意不会向无关第三方共享或出售。',
      '三、您的权利：您可随时申请查询、更正或删除您提交的联系信息。正式上线前请结合实际部署的统计或客服组件补充细则。',
    ],
  },
  terms: {
    title: '用户协议（官网预留模板）',
    sub: legalSub,
    paragraphs: [
      '欢迎访问广州衍川科技有限公司官方网站。浏览或使用本网站前，请仔细阅读本协议。',
      '一、知识产权：本网站展示的原创文字、图形标识（含“衍川科技”及“YANCHUAN TECHNOLOGY”品牌视觉标识）、界面设计与代码均归广州衍川科技有限公司所有，未经书面许可不得擅自复制或商用。',
      '二、合作说明：本网站介绍的业务方向与交付标准仅作参考，具体项目范围、周期、费用及知识产权归属均以双方正式签署的书面合同为准。',
      '三、法律适用：本协议适用中华人民共和国法律。如发生争议，双方友好协商解决；协商不成的，提交广州衍川科技有限公司所在地有管辖权的人民法院处理。',
    ],
  },
  icp: {
    title: 'ICP 备案信息说明',
    sub: '广州衍川科技有限公司 · 粤ICP备2026191603号-2',
    paragraphs: [
      '本网站已完成工业和信息化部 ICP 互联网信息服务备案，备案编号：粤ICP备2026191603号-2。',
      '您可通过页脚备案号链接或下方工信部政务服务平台查询核验备案信息。',
    ],
  },
};
