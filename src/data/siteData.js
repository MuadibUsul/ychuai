export const SITE_CONFIG = {
  legalName: '广州衍川科技有限公司',
  brandCn: '衍川科技',
  brandEn: 'YANCHUAN TECHNOLOGY',
  city: '中国 · 广州',
  coordinates: '23°07′44″N 113°15′51″E',
  // 对外邮箱尚未确认，保持为空。确认前不要填写 hello@ychuai.cn 或 contact@yanchuantech.cn 等占位地址。
  contactEmail: '',
  // ychuai.cn 网站备案号尚未取得，保持为空。不要填写主体号，也不要使用产品站的「粤ICP备2026191603号-1」。
  icpNumber: '',
  icpUrl: 'https://beian.miit.gov.cn/',
  // 公安联网备案号未确认，保持为空；有号后再填写并展示。
  policeRecord: '',
  policeUrl: '',
  // 法律文档生效日期未确认，为空时展示「待上线确认」，不要擅自填写具体日期。
  legalEffectiveDate: '',
  copyrightYear: '2026',
};

const legalSub = SITE_CONFIG.legalEffectiveDate
  ? `广州衍川科技有限公司 · 生效日期：${SITE_CONFIG.legalEffectiveDate}`
  : '广州衍川科技有限公司 · 生效日期：待上线确认';

export const WORKSPACE_ITEMS = [
  {
    id: 'agent',
    sidebarLabel: '多智能体工作流',
    code: 'YC-1042',
    index: '1 / 4',
    title: '企业知识库与多智能体任务编排底座',
    desc: '将复杂业务流程拆解为可观测节点，结合混合向量检索（RAG）与人工确认步骤，让大模型稳定落地到真实日常作业。',
    activity: [
      { actor: '产品架构师', time: '14:20', text: '定义意图路由与权限边界，接入企业私有文档库。' },
      { actor: 'Yanchuan Agent', time: '14:22', text: '自动完成 3 组知识切片召回评测，引用准确率 96.2%。' },
      { actor: '工程交付', time: '14:25', text: '流式界面组件与审计日志就绪，状态切换为「可演示」。' },
    ],
    props: [
      { k: '方向类型', v: '自研探索 + 共创' },
      { k: '核心能力', v: 'Agent · RAG · 路由' },
      { k: '模型支持', v: 'DeepSeek / 通义 / 私有' },
      { k: '交付形态', v: 'Web 工作台 / API' },
    ],
  },
  {
    id: 'mobile',
    sidebarLabel: '移动应用与小程序',
    code: 'YC-1088',
    index: '2 / 4',
    title: 'AI 原生移动 App 与微信小程序全链路开发',
    desc: '面向中国移动生态深度优化，覆盖 iOS、Android 原生/跨端开发与微信小程序，兼顾 60fps 交互流畅度与合规上架。',
    activity: [
      { actor: '移动端工程', time: '10:05', text: '完成冷启动优化与弱网本地缓存策略，首屏渲染 < 400ms。' },
      { actor: 'Yanchuan Agent', time: '10:12', text: '集成流式语音输入与多模态卡片渲染组件。' },
      { actor: '合规检查', time: '10:18', text: 'App Store、华为/小米及微信小程序隐私清单核验通过。' },
    ],
    props: [
      { k: '方向类型', v: '企业定制开发' },
      { k: '覆盖终端', v: 'iOS · Android · 小程序' },
      { k: '典型周期', v: 'MVP 4–8 周' },
      { k: '上架协助', v: '全渠道审核支持' },
    ],
  },
  {
    id: 'tools',
    sidebarLabel: '自研 AI 效率工具',
    code: 'YC-1105',
    index: '3 / 4',
    title: '低干扰、本地优先的智能创作与效率套件',
    desc: '把 AI 生成与归纳能力隐藏在顺手的交互细节背后，面向创作者、产品与研发团队孵化轻量级桌面与 Web 工具。',
    activity: [
      { actor: '交互设计', time: '09:30', text: '统一键盘优先快捷流与低噪点纸感阅读视图。' },
      { actor: '前端工程', time: '09:45', text: '实现 Local-First 本地即时响应与增量云端同步。' },
      { actor: '内测反馈', time: '10:00', text: '开放早期种子用户内测与垂直场景插件扩展。' },
    ],
    props: [
      { k: '方向类型', v: '自研产品孵化' },
      { k: '数据架构', v: 'Local-First 优先' },
      { k: '当前阶段', v: '持续迭代中' },
      { k: '开放合作', v: '欢迎内测交流' },
    ],
  },
  {
    id: 'enterprise',
    sidebarLabel: '企业 SaaS 与私有化',
    code: 'YC-1120',
    index: '4 / 4',
    title: '现代 Web SaaS 平台与既有业务系统智能化升级',
    desc: '从零打造高性能管理后台与 B2B SaaS，或为传统 ERP / CRM 平滑接入大模型能力，支持阿里云、腾讯云及本地机房私有化交付。',
    activity: [
      { actor: '系统架构', time: '16:10', text: '锁定 PostgreSQL 数据模型与细粒度 RBAC 权限体系。' },
      { actor: '安全部署', time: '16:28', text: '生成 Docker / K8s 一键私有化部署包，确保数据不出域。' },
      { actor: '资产移交', time: '16:40', text: '完整 Git 源码仓库与 OpenAPI 接口文档验收归档。' },
    ],
    props: [
      { k: '方向类型', v: '企业定制交付' },
      { k: '技术栈', v: 'React · Go · Python' },
      { k: '部署环境', v: '云端 / 本地私有化' },
      { k: '源码归属', v: '100% 移交客户' },
    ],
  },
];

export const PLANNING_PILLS = [
  {
    id: 'mvp',
    label: '移动 App / 小程序 MVP +',
    note: '典型周期：4–8 周',
    bars: [
      { name: '需求拆解与交互原型', left: '0%', width: '28%', tone: 'bg-ink/15 text-ink' },
      { name: '视觉系统与核心研发', left: '22%', width: '48%', tone: 'bg-clay/20 text-clay border border-clay/30' },
      { name: '联调测试与隐私合规', left: '62%', width: '24%', tone: 'bg-ink/10 text-ink' },
      { name: '应用商店上架与源码移交', left: '80%', width: '20%', tone: 'bg-ink text-ivory' },
    ],
  },
  {
    id: 'ai-sys',
    label: '企业 AI 智能体落地 +',
    note: '典型周期：3–6 周',
    bars: [
      { name: '业务语料梳理与评测集', left: '0%', width: '30%', tone: 'bg-ink/15 text-ink' },
      { name: 'RAG 检索与多模型网关', left: '24%', width: '44%', tone: 'bg-clay/20 text-clay border border-clay/30' },
      { name: '权限隔离与私有化容器', left: '60%', width: '26%', tone: 'bg-ink/10 text-ink' },
      { name: '生产上线与运维移交', left: '82%', width: '18%', tone: 'bg-ink text-ivory' },
    ],
  },
  {
    id: 'saas',
    label: '现代 Web SaaS 重构 +',
    note: '典型周期：6–10 周',
    bars: [
      { name: '架构评审与接口契约', left: '0%', width: '26%', tone: 'bg-ink/15 text-ink' },
      { name: '设计系统与前后端并行', left: '20%', width: '52%', tone: 'bg-clay/20 text-clay border border-clay/30' },
      { name: '数据迁移与压测验收', left: '66%', width: '22%', tone: 'bg-ink/10 text-ink' },
      { name: '灰度切换与文档交付', left: '84%', width: '16%', tone: 'bg-ink text-ivory' },
    ],
  },
];

export const AGENT_DEMOS = {
  rag: [
    { role: '业务团队', badge: '指令', text: '梳理本周客户反馈中关于“移动端离线同步”的 3 个最高频诉求，并生成研发子任务。' },
    {
      role: 'Yanchuan Agent', badge: '执行 · 4.2s', isAgent: true,
      text: '已检索 128 条工单记录并去重聚类，自动创建 3 项高优先级任务并关联对应代码模块：',
      items: [
        'YC-2298 支持弱网草稿本地持久化与断线续传',
        'YC-2304 合并重复同步请求以降低电量消耗',
        'YC-2311 同步冲突时提供可视化差异保留提示',
      ],
    },
  ],
  mobile: [
    { role: '产品经理', badge: '指令', text: '检查本次微信小程序发版包的隐私接口调用与首屏体积，给出上线前修复清单。' },
    {
      role: 'Yanchuan Agent', badge: '执行 · 2.8s', isAgent: true,
      text: '已完成静态包体扫描与合规规则比对，生成可直接合并的优化建议：',
      items: [
        '主包体积 1.42MB（符合 < 2MB 规范），分包预加载已就绪',
        '定位与相册权限已补全二次说明弹窗与拒绝降级路径',
        '流式对话 SSE 断线重连间隔调整为指数退避策略',
      ],
    },
  ],
};

export const LEGAL_DOCS = {
  privacy: {
    title: '隐私政策（官网预留模板）',
    sub: legalSub,
    paragraphs: [
      '广州衍川科技有限公司（简称“衍川科技”或“我们”）高度重视您的个人信息与隐私保护。本政策依据《中华人民共和国个人信息保护法》《中华人民共和国网络安全法》等相关法律法规框架拟定。',
      '一、信息收集：当您通过官网表单提交咨询或发送邮件时，我们仅收集您主动填写的称呼、联系方式及项目简述，用于沟通合作事宜。本官网不强制要求注册登录。',
      '二、信息使用与存储：您的联系信息仅用于商务与技术咨询回复，未经明确同意不会向无关第三方共享或出售。数据存储于中华人民共和国境内的安全服务器。',
      '三、您的权利：您可随时通过官网公布邮箱申请查询、更正或删除您提交的联系信息。正式上线前请结合实际部署的统计或客服组件补充细则。',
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
    title: 'ICP 备案信息位说明',
    sub: '中国大陆服务器上线合规预留',
    paragraphs: [
      '当前页脚已为广州衍川科技有限公司预留标准工信部 ICP 备案号展示位。',
      '完成备案后，在 src/data/siteData.js 中替换 icpNumber 字段即可自动展示并支持跳转工信部备案查询页。',
    ],
  },
};
