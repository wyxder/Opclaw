import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, ArrowUp, BookOpen, Bot, Building2,
  CircleDollarSign, Gauge, Layers, Menu, Moon, Quote, Radar, ShieldCheck, Sparkles,
  Star, Sun, Users, Workflow, Wrench, X as CloseIcon,
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis,
} from 'recharts';
import { Avatar } from '@qzda/web-ui';
import { cn } from '@qzda/web-utils';
import { BrandLogo } from '@/components/brand';
import { useUiStore } from '@/stores/uiStore';
import './landing.css';

/* ============================ 数据 ============================ */

const NAV_ITEMS = [
  { id: 'personas', label: '用户画像' },
  { id: 'features', label: '特色功能' },
  { id: 'compare', label: '竞品分析' },
  { id: 'voices', label: '用户评价' },
  { id: 'pricing', label: '会员计划' },
];

const HERO_STATS = [
  { value: '16', label: '大能力模块' },
  { value: '4', label: '类角色协同' },
  { value: '10', label: '办公知识包' },
  { value: '0', label: '默认信任' },
];

/** 跑马灯：真实图表 + 特色功能 + 行动呼吁 */
type MetricCard = {
  icon: typeof Bot;
  feature: string;
  title: string;
  desc: string;
  value: string;
  unit: string;
  delta: string;
  trend: 'up' | 'down';
  chart: 'area' | 'bar' | 'line';
  data: { name: string; v: number }[];
  accent: string;
};

const METRIC_CARDS: MetricCard[] = [
  {
    icon: Bot,
    feature: '数字伙伴 · 专家协作',
    title: '协作效率',
    desc: '多伙伴同台协作，上下文连续不中断。',
    value: '38%',
    unit: '效率提升',
    delta: '+38%',
    trend: 'up',
    chart: 'area',
    data: [
      { name: '1月', v: 12 }, { name: '2月', v: 18 }, { name: '3月', v: 16 },
      { name: '4月', v: 24 }, { name: '5月', v: 31 }, { name: '6月', v: 38 },
    ],
    accent: '#4f46e5',
  },
  {
    icon: ShieldCheck,
    feature: '零信任 · 审计中心',
    title: '审计覆盖',
    desc: '敏感操作全链路留痕，可检索可复核。',
    value: '100%',
    unit: '审计覆盖',
    delta: '0 遗漏',
    trend: 'up',
    chart: 'bar',
    data: [
      { name: '身份', v: 88 }, { name: '权限', v: 92 }, { name: '执行', v: 96 },
      { name: '数据', v: 99 }, { name: '复核', v: 100 },
    ],
    accent: '#6d28d9',
  },
  {
    icon: Wrench,
    feature: '技能中心 · 岗位包',
    title: '技能装配',
    desc: '岗位包一键装配，开箱即用免配置。',
    value: '12×',
    unit: '交付提速',
    delta: '+12x',
    trend: 'up',
    chart: 'line',
    data: [
      { name: 'W1', v: 1 }, { name: 'W2', v: 3 }, { name: 'W3', v: 5 },
      { name: 'W4', v: 8 }, { name: 'W5', v: 10 }, { name: 'W6', v: 12 },
    ],
    accent: '#ff7a1b',
  },
  {
    icon: CircleDollarSign,
    feature: '模型服务 · 成本治理',
    title: '执行成本',
    desc: '多模型路由与用量配额，成本可治理。',
    value: '27%',
    unit: '成本下降',
    delta: '-27%',
    trend: 'down',
    chart: 'area',
    data: [
      { name: '1月', v: 40 }, { name: '2月', v: 36 }, { name: '3月', v: 33 },
      { name: '4月', v: 30 }, { name: '5月', v: 28 }, { name: '6月', v: 27 },
    ],
    accent: '#0ea5e9',
  },
];

const PERSONAS = [
  {
    icon: Workflow,
    role: '业务构建者',
    code: 'operator',
    image: '/avatars/employees/de-bizops-manager.png',
    title: '把重复流程交给数字伙伴',
    desc: '用可视化编排把业务规则沉淀成流程模板，一次搭建、长期复用。',
    points: ['拖拽式流程编排', '技能一键装配', '个人模板沉淀'],
  },
  {
    icon: Building2,
    role: '平台管理员',
    code: 'admin',
    image: '/avatars/employees/de-it-head.png',
    title: '统一接入，成本可控',
    desc: '集中管理模型供应商、工作区、技能与权限，接入与用量一目了然。',
    points: ['多模型供应商', '工作区与成员治理', '用量与配额'],
  },
  {
    icon: Radar,
    role: '合规审计员',
    code: 'auditor',
    image: '/avatars/employees/de-compliance.png',
    title: '每一操作都有据可查',
    desc: '零信任持续验证叠加审计证据链，敏感动作可追溯、可复核。',
    points: ['全链路审计', '双人审批 SoD', '证据留存'],
  },
  {
    icon: Users,
    role: '一线团队成员',
    code: 'viewer',
    image: '/avatars/employees/de-workplace.png',
    title: '随用随取的知识与技能',
    desc: '在统一入口获得知识检索、文档处理与专家协作，不必来回切换工具。',
    points: ['知识检索', '办公文档处理', '专家协作'],
  },
];

const FEATURES = [
  {
    icon: Bot,
    title: '数字伙伴与专家协作',
    desc: '多角色数字伙伴与专家席位同台协作，上下文、记忆与任务连续贯通。',
    tag: 'M05 · M02',
  },
  {
    icon: Wrench,
    title: '技能中心',
    desc: '可插拔技能与岗位包一键装配，内置签名校验与危险模式扫描。',
    tag: 'M09',
  },
  {
    icon: BookOpen,
    title: '知识中心',
    desc: '知识包、文档解析与语义检索，办公知识开箱即用。',
    tag: 'M08',
  },
  {
    icon: Workflow,
    title: '工作流程',
    desc: '可视化编排、审批闸与流程模板，Temporal 驱动可靠执行。',
    tag: 'M06',
  },
  {
    icon: ShieldCheck,
    title: '零信任与审计中心',
    desc: '持续验证、双人审批与全链路审计，敏感操作留痕可追溯。',
    tag: 'M13 · M14 · M15',
  },
  {
    icon: CircleDollarSign,
    title: '模型与成本治理',
    desc: '多模型接入、用量配额与凭据加密入库，成本可度量、可治理。',
    tag: 'M07 · M12',
  },
];


type Mark = 'yes' | 'no' | 'partial';

const MARK_META: Record<Mark, { icon: string; label: string; className: string }> = {
  yes: { icon: '✅', label: '支持', className: 'text-emerald-600 dark:text-emerald-400' },
  no: { icon: '❌', label: '不支持', className: 'text-slate-400' },
  partial: { icon: '⚠️', label: '部分支持', className: 'text-amber-500' },
};

const COMPARISON_ROWS: { dimension: string; ours: Mark; general: Mark; oa: Mark; oss: Mark }[] = [
  { dimension: '零信任权限与持续验证', ours: 'yes', general: 'no', oa: 'partial', oss: 'no' },
  { dimension: '全链路审计与证据留存', ours: 'yes', general: 'no', oa: 'partial', oss: 'partial' },
  { dimension: '技能 · 知识 · 流程一体化', ours: 'yes', general: 'partial', oa: 'no', oss: 'partial' },
  { dimension: '数字伙伴与专家协作', ours: 'yes', general: 'partial', oa: 'no', oss: 'partial' },
  { dimension: '多模型接入与成本治理', ours: 'yes', general: 'yes', oa: 'no', oss: 'partial' },
  { dimension: '记忆与上下文沉淀', ours: 'yes', general: 'partial', oa: 'no', oss: 'yes' },
  { dimension: '开箱即用的办公资产', ours: 'yes', general: 'no', oa: 'partial', oss: 'no' },
  { dimension: '私有化部署与合规', ours: 'yes', general: 'no', oa: 'yes', oss: 'yes' },
];

const TESTIMONIALS = [
  {
    name: '林先生',
    role: '制造业 · 数字化负责人',
    quote: '以前流程散落在多个系统，现在把规则沉淀成流程模板，交付周期明显缩短。',
    stars: 5,
  },
  {
    name: '陈女士',
    role: '集团 IT · 平台管理员',
    quote: '模型、技能和工作区集中在一个控制面，接入和成本终于能统一治理。',
    stars: 5,
  },
  {
    name: '周先生',
    role: '企业 · 内控与合规',
    quote: '敏感操作有审批和审计证据链，AI 不再是无法解释的黑盒。',
    stars: 5,
  },
  {
    name: '赵女士',
    role: '业务运营 · 一线成员',
    quote: '知识检索、文档处理和专家协作都在一个入口，日常效率提升很直接。',
    stars: 4,
  },
];

const PLANS = [
  {
    name: '免费版',
    price: '¥0',
    unit: '/ 永久',
    desc: '适合个人与小团队体验核心能力',
    features: ['1 个工作区', '3 个数字伙伴', '基础技能与知识包', '社区支持'],
    cta: '立即使用',
    featured: false,
  },
  {
    name: '专业版',
    price: '¥299',
    unit: '/ 席 / 月',
    desc: '适合成长型团队规模化协作',
    features: ['不限工作区数量', '全部技能与知识包', '流程编排与模板', '审计报表与导出', '优先技术支持'],
    cta: '立即使用',
    featured: true,
  },
  {
    name: '企业版',
    price: '定制',
    unit: '',
    desc: '适合对合规与私有化有要求的企业',
    features: ['私有化部署', 'SSO / OIDC 单点登录', 'Vault 凭据托管', '双人审批 SoD', '专属成功经理'],
    cta: '联系商务',
    featured: false,
  },
];

/* ============================ 工具组件 ============================ */

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** 滚动进入视口后触发一次进场动效。 */
function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
            io.disconnect();
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn('lp-reveal', className)} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  desc,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  desc: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' ? 'mx-auto text-center' : 'text-left')}>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--brand)]">
        <Sparkles className="h-3 w-3" /> {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-[var(--text-secondary)] sm:text-base">{desc}</p>
    </div>
  );
}

function MarkCell({ mark }: { mark: Mark }) {
  const meta = MARK_META[mark];
  return (
    <span className={cn('inline-flex items-center justify-center text-lg', meta.className)} title={meta.label} aria-label={meta.label}>
      {meta.icon}
    </span>
  );
}

function HeroVisual() {
  const mockNav = [Bot, Workflow, BookOpen, Wrench];
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="lp-float relative rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 shadow-[0_30px_80px_-30px_rgba(109,40,217,0.5)]">
        <div className="mb-3 flex items-center gap-1.5 border-b border-[var(--border)] pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
          <span className="ml-2 text-[11px] font-semibold text-[var(--text-muted)]">qzda · 专家协作</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[var(--brand-light)] px-2 py-0.5 text-[10px] font-semibold text-[var(--brand)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" /> 零信任
          </span>
        </div>
        <div className="grid grid-cols-[52px_minmax(0,1fr)] gap-3">
          <div className="space-y-2">
            {mockNav.map((Icon, i) => (
              <div
                key={i}
                className={cn(
                  'grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)]',
                  i === 0 ? 'bg-[var(--brand)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]',
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            ))}
          </div>
          <div className="space-y-2.5">
            <div className="ml-auto max-w-[86%] rounded-2xl rounded-tr-sm bg-[var(--brand)] px-3 py-2 text-[11px] leading-5 text-white">
              帮我梳理本季度销售流程，并生成可执行模板。
            </div>
            <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-[11px] leading-5 text-[var(--text-secondary)]">
              已拆解为 <b>4</b> 个节点，命中知识包 <b>2</b> 个。正在生成审批闸…
              <div className="lp-typing mt-2 flex">
                <span /><span /><span />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['知识检索', '流程编排', '审计留痕'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="lp-float-slow absolute -left-5 top-16 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] px-3 py-2 shadow-[var(--shadow-lg)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand)]" /> 持续验证
        </div>
      </div>
      <div className="absolute -right-4 bottom-10 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] px-3 py-2 shadow-[var(--shadow-lg)]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--text-secondary)]">
          <Layers className="h-3.5 w-3.5 text-[#ff7a1b]" /> 全链路审计
        </div>
      </div>
    </div>
  );
}

const CHART_GRID = 'var(--border)';

/** 跑马灯里的真实迷你图表（面积 / 柱状 / 折线） */
function MiniChart({
  chart,
  data,
  accent,
  id,
}: {
  chart: 'area' | 'bar' | 'line';
  data: { name: string; v: number }[];
  accent: string;
  id: string;
}) {
  const tooltip = (
    <Tooltip
      cursor={false}
      contentStyle={{
        borderRadius: 10,
        border: '1px solid var(--border)',
        background: 'var(--surface-1)',
        fontSize: 11,
        boxShadow: 'var(--shadow-lg)',
      }}
      labelStyle={{ display: 'none' }}
      itemStyle={{ color: 'var(--text)' }}
    />
  );

  return (
    <div className="mt-2 h-24 w-full" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        {chart === 'bar' ? (
          <BarChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID} />
            <XAxis dataKey="name" hide />
            {tooltip}
            <Bar dataKey="v" radius={[4, 4, 0, 0]} fill={accent} isAnimationActive={false} />
          </BarChart>
        ) : chart === 'line' ? (
          <LineChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID} />
            <XAxis dataKey="name" hide />
            {tooltip}
            <Line type="monotone" dataKey="v" stroke={accent} strokeWidth={2.5} dot={false} isAnimationActive={false} />
          </LineChart>
        ) : (
          <AreaChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.45} />
                <stop offset="100%" stopColor={accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_GRID} />
            <XAxis dataKey="name" hide />
            {tooltip}
            <Area
              type="monotone"
              dataKey="v"
              stroke={accent}
              strokeWidth={2.5}
              fill={`url(#${id})`}
              isAnimationActive={false}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

/** 用户评价轮播卡片 */
function TestimonialCard({ item }: { item: (typeof TESTIMONIALS)[number] }) {
  return (
    <figure className="relative mx-2.5 flex w-[360px] shrink-0 flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 shadow-[var(--shadow-sm)]">
      <Quote className="absolute right-4 top-4 h-7 w-7 text-[var(--brand)] opacity-15" />
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              'h-3.5 w-3.5',
              index < item.stars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[var(--border-strong)]',
            )}
          />
        ))}
      </div>
      <blockquote className="mt-3 flex-1 text-[14px] leading-7 text-[var(--text)]">“{item.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3 border-t border-[var(--border)] pt-3">
        <Avatar name={item.name} size={34} />
        <div>
          <div className="text-sm font-bold">{item.name}</div>
          <div className="text-[11px] text-[var(--text-muted)]">{item.role}</div>
        </div>
      </figcaption>
    </figure>
  );
}

/* ============================ 页面 ============================ */

export default function LandingPage() {
  const { theme, toggleTheme } = useUiStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 620);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="lp-root min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* ================= 顶部导航 ================= */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--glass-bg)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/welcome" className="flex items-center gap-2.5">
            <BrandLogo className="h-8 w-8 shrink-0" />
            <span className="leading-none">
              <span className="block text-[17px] font-extrabold tracking-tight">企智搭</span>
              <span className="mt-1 block text-[9px] font-semibold tracking-[0.18em] text-[var(--text-muted)]">
                QIZHIDA · PARTNER PLATFORM
              </span>
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToId(item.id)}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text)]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className={cn('lp-theme-wrap', theme === 'dark' && 'is-on')}>
              <div className="lp-rainbow-ring" aria-hidden="true" />
              <button
                type="button"
                onClick={toggleTheme}
                className="lp-theme-btn grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
                title={theme === 'light' ? '切换到深色' : '切换到浅色'}
                aria-label="切换主题"
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>
            </div>

            <Link
              to="/login"
              className="hidden h-9 items-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 text-[13px] font-semibold text-white shadow-[var(--shadow-sm)] transition-all hover:-translate-y-px hover:bg-[var(--brand-hover)] hover:shadow-[var(--shadow-md)] sm:inline-flex"
            >
              立即使用 <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] lg:hidden"
              aria-label="打开菜单"
            >
              {menuOpen ? <CloseIcon className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-3 lg:hidden">
            <div className="grid gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    scrollToId(item.id);
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white sm:hidden"
              >
                立即使用 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ================= Hero ================= */}
      <section className="relative overflow-hidden">
        <div className="lp-hero-bg" aria-hidden="true" />
        <div className="lp-blob lp-blob--a" aria-hidden="true" />
        <div className="lp-blob lp-blob--b" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-3.5 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] shadow-[var(--shadow-xs)]">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[var(--brand)]" />
              安全零信任 · 人机协同 · 成本治理
            </span>

            <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
              让每个组织拥有
              <br />
              <span className="lp-gradient-text">可信可控的数字伙伴</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-8 text-[var(--text-secondary)] sm:text-[17px]">
              企智搭 · 数字伙伴平台把
              <b className="text-[var(--text)]">专家协作</b>、<b className="text-[var(--text)]">技能</b>、
              <b className="text-[var(--text)]">知识</b>、<b className="text-[var(--text)]">工作流程</b>
              与<b className="text-[var(--text)]">零信任审计</b>收敛到一个控制面，让智能执行既有生产力，也有边界。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="lp-shine inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--brand)] px-6 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(79,70,229,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_18px_36px_-12px_rgba(79,70,229,0.8)]"
              >
                立即使用 <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToId('features')}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-1)] px-6 text-sm font-semibold text-[var(--text)] transition-all hover:-translate-y-0.5 hover:bg-[var(--bg-hover)] hover:shadow-[var(--shadow-md)]"
              >
                探索能力 <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface-1)] px-3 py-3 shadow-[var(--shadow-xs)]">
                  <div className="text-2xl font-black tracking-tight text-[var(--brand)]">{stat.value}</div>
                  <div className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* ================= 能力数据带（跑马灯 · 功能亮点 + 行动呼吁） ================= */}
      <section className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--surface-2)] py-6">
        <div className="lp-marquee">
          <div className="lp-marquee-track">
            {[
              ...METRIC_CARDS, ...METRIC_CARDS, ...METRIC_CARDS, ...METRIC_CARDS,
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <article
                  key={`${card.title}-${i}`}
                  className="mx-2.5 w-[300px] shrink-0 rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-4 shadow-[var(--shadow-sm)] transition-colors hover:border-[var(--brand)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--brand-light)] text-[var(--brand)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold">{card.feature}</div>
                        <div className="truncate text-[10px] uppercase tracking-wider text-[var(--text-muted)]">{card.title}</div>
                      </div>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                        card.trend === 'up'
                          ? 'bg-[var(--brand-light)] text-[var(--brand)]'
                          : 'bg-[var(--info-bg)] text-[var(--info)]',
                      )}
                    >
                      {card.delta}
                    </span>
                  </div>

                  <div className="mt-3 flex items-end gap-1.5">
                    <span className="text-2xl font-black tracking-tight" style={{ color: card.accent }}>{card.value}</span>
                    <span className="pb-1 text-[10px] text-[var(--text-muted)]">{card.unit}</span>
                  </div>

                  <MiniChart id={`metric-grad-${i}`} chart={card.chart} data={card.data} accent={card.accent} />

                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">{card.desc}</p>
                    <Link
                      to="/login"
                      className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[var(--brand)] hover:underline"
                    >
                      立即使用 <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 用户画像 ================= */}
      <section id="personas" className="lp-section border-y border-[var(--border)] bg-[var(--surface-2)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="用户画像"
              title="四类角色，在同一平台各得其所"
              desc="平台按角色划分导航与权限，从业务构建到合规审计，每个人都在自己的边界内高效协作。"
            />
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PERSONAS.map((persona, i) => {
              const Icon = persona.icon;
              return (
                <Reveal key={persona.code} delay={i * 80} className="h-full">
                  <article className="lp-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-[var(--shadow-sm)]">
                    <div className="relative aspect-[5/4] overflow-hidden bg-gradient-to-br from-[var(--brand-light)] via-[var(--surface-2)] to-[var(--bg)]">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(109,40,217,0.16),transparent_66%)]" />
                      <img
                        src={persona.image}
                        alt={`${persona.role}人物封面`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-contain object-bottom p-2 transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--bg)] to-transparent" />
                      <span className="absolute left-3 top-3 rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {persona.code}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand)] px-2.5 py-1 text-[11px] font-bold text-white shadow-[var(--shadow-md)]">
                        <Icon className="h-3 w-3" /> {persona.role}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-sm font-semibold text-[var(--brand)]">{persona.title}</p>
                      <p className="mt-2 flex-1 text-[13px] leading-6 text-[var(--text-secondary)]">{persona.desc}</p>
                      <ul className="mt-4 space-y-1.5">
                        {persona.points.map((point) => (
                          <li key={point} className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                            <span className="h-1 w-1 rounded-full bg-[var(--brand)]" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 特色功能 ================= */}
      <section id="features" className="lp-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="特色功能"
            title="把智能能力，做成可治理的产品能力"
            desc="不只是模型调用，而是把协作、技能、知识、流程、权限与成本收拢成可运营、可审计的一体化平台。"
          />
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={i * 70} className="h-full">
                <article className="lp-feature lp-card group relative h-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] p-6 shadow-[var(--shadow-sm)]">
                  <div className="lp-feature__glow" aria-hidden="true" />
                  <span className="absolute right-4 top-4 rounded-full bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                    {feature.tag}
                  </span>
                  <span className="pointer-events-none absolute -bottom-7 right-2 select-none text-7xl font-black leading-none text-[var(--text)] opacity-[0.04]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="lp-feature__icon grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[var(--brand)] to-[#8b5cf6] text-white shadow-[0_10px_22px_-10px_rgba(109,40,217,0.7)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">{feature.desc}</p>
                  <div className="mt-5 flex items-center gap-1 text-xs font-semibold text-[var(--brand)] transition-all duration-300 group-hover:gap-2">
                    <Link to="/login" className="inline-flex items-center gap-1 hover:underline">
                      立即体验 <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>


      {/* ================= 竞品分析 ================= */}
      <section id="compare" className="lp-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="竞品分析"
            title="不是更强的聊天框，而是更完整的执行底座"
            desc="与通用 AI 助手、传统 OA + RPA 及开源 Agent 框架相比，企智搭在治理、审计与一体化上形成明确差异。"
          />
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-10 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-1)] shadow-[var(--shadow-lg)]">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  <th className="lp-table-sticky bg-[var(--surface-2)] px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    能力维度
                  </th>
                  <th className="bg-[var(--brand-light)] px-4 py-4 text-center text-sm font-extrabold text-[var(--brand)]">企智搭</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-[var(--text-secondary)]">通用 AI 助手</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-[var(--text-secondary)]">传统 OA + RPA</th>
                  <th className="px-4 py-4 text-center text-xs font-semibold text-[var(--text-secondary)]">开源 Agent 框架</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.dimension} className="border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--bg-hover)]">
                    <td className="lp-table-sticky bg-[var(--surface-1)] px-5 py-3.5 text-[13px] font-semibold text-[var(--text)]">
                      {row.dimension}
                    </td>
                    <td className="bg-[var(--brand-light)] px-4 py-3.5 text-center">
                      <MarkCell mark={row.ours} />
                    </td>
                    <td className="px-4 py-3.5 text-center"><MarkCell mark={row.general} /></td>
                    <td className="px-4 py-3.5 text-center"><MarkCell mark={row.oa} /></td>
                    <td className="px-4 py-3.5 text-center"><MarkCell mark={row.oss} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-6 text-[var(--text-muted)]">
            注：上表为基于公开能力类别的定性归纳，用于说明产品定位差异，并非针对具体厂商的评测结论。
          </p>
        </Reveal>
      </section>

      {/* ================= 用户评价 ================= */}
      <section id="voices" className="lp-section border-y border-[var(--border)] bg-[var(--surface-2)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="用户评价"
              title="来自不同角色的真实体验反馈"
              desc="以下为产品体验反馈示例，覆盖数字化、IT、合规与业务运营等典型视角。"
            />
          </Reveal>
        </div>

        <div className="mt-12 space-y-4">
          <div className="lp-marquee">
            <div className="lp-marquee-track lp-marquee-track--reverse">
              {[...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS].map((item, i) => (
                <TestimonialCard key={`up-${i}`} item={item} />
              ))}
            </div>
          </div>
          <div className="lp-marquee">
            <div className="lp-marquee-track">
              {[...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS, ...TESTIMONIALS].map((item, i) => (
                <TestimonialCard key={`down-${i}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= 会员计划 ================= */}
      <section id="pricing" className="lp-section mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="会员计划"
            title="按团队规模与合规要求，选择合适的方案"
            desc="从个人体验到企业私有化，能力随规模平滑扩展；企业版支持 SSO、Vault 与双人审批等治理能力。"
          />
        </Reveal>

        <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <Reveal key={plan.name} delay={i * 90} className="h-full">
              <article
                className={cn(
                  'lp-card relative flex h-full flex-col rounded-2xl border p-7 shadow-[var(--shadow-sm)]',
                  plan.featured
                    ? 'border-[var(--brand)] bg-[var(--surface-1)] shadow-[0_26px_60px_-24px_rgba(79,70,229,0.6)]'
                    : 'border-[var(--border)] bg-[var(--surface-1)]',
                )}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--brand)] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-[var(--shadow-md)]">
                    最受欢迎
                  </span>
                )}
                <h3 className="text-lg font-extrabold">{plan.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{plan.desc}</p>
                <div className="mt-5 flex items-end gap-1">
                  <span className="text-3xl font-black tracking-tight">{plan.price}</span>
                  <span className="pb-1 text-xs text-[var(--text-muted)]">{plan.unit}</span>
                </div>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-[13px] text-[var(--text-secondary)]">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--brand-light)] text-[10px] text-[var(--brand)]">
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                {plan.cta === '立即使用' ? (
                  <Link
                    to="/login"
                    className={cn(
                      'mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-all hover:-translate-y-0.5',
                      plan.featured
                        ? 'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--bg-hover)]',
                    )}
                  >
                    立即使用 <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => scrollToId('footer')}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-bold text-[var(--text)] transition-all hover:-translate-y-0.5 hover:bg-[var(--bg-hover)]"
                  >
                    联系商务 <ArrowUpRight className="h-4 w-4" />
                  </button>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        <p className="mt-5 text-center text-xs text-[var(--text-muted)]">
          以上为演示定价，最终价格与服务范围以商务报价为准。
        </p>
      </section>

      {/* ================= 结尾 CTA ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4f46e5] via-[#6d28d9] to-[#ff7a1b] p-10 text-white shadow-[0_30px_80px_-30px_rgba(109,40,217,0.7)] sm:p-14">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">现在，就让数字伙伴开始工作</h2>
                <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">
                  登录即可体验专家协作、技能装配、知识检索与流程编排，全部能力开箱即用。
                </p>
              </div>
              <Link
                to="/login"
                className="lp-shine inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-white px-7 text-sm font-extrabold text-[#4f46e5] shadow-lg transition-all hover:-translate-y-0.5"
              >
                立即使用 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= 页脚 ================= */}
      <footer id="footer" className="lp-section border-t border-[var(--border)] bg-[var(--surface-2)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8" />
              <div className="leading-none">
                <div className="text-base font-extrabold">企智搭</div>
                <div className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-[var(--text-muted)]">
                  QIZHIDA · PARTNER PLATFORM
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-6 text-[var(--text-secondary)]">
              安全零信任 · 先进生产力 · 成本新范式。让数字伙伴在受控协同中创造可衡量的业务价值。
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">产品</h4>
            <ul className="mt-4 space-y-2 text-[13px] text-[var(--text-secondary)]">
              {
                [
                  { label: '用户画像', id: 'personas' },
                  { label: '特色功能', id: 'features' },
                  { label: '竞品分析', id: 'compare' },
                  { label: '会员计划', id: 'pricing' },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => scrollToId(item.id)}
                      className="transition-colors hover:text-[var(--brand)]"
                    >
                      {item.label}
                    </button>
                  </li>
                ))
              }
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">角色</h4>
            <ul className="mt-4 space-y-2 text-[13px] text-[var(--text-secondary)]">
              {['业务构建者', '平台管理员', '合规审计员', '一线成员'].map((label) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => scrollToId('personas')}
                    className="transition-colors hover:text-[var(--brand)]"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">商务咨询</h4>
            <ul className="mt-4 space-y-2 text-[13px] text-[var(--text-secondary)]">
              <li>企业采购与私有化部署</li>
              <li>SSO / Vault 集成评估</li>
              <li>
                <Link to="/login" className="font-semibold text-[var(--brand)] transition-opacity hover:opacity-80">
                  登录平台 →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[var(--border)]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] text-[var(--text-muted)] sm:flex-row sm:px-6 lg:px-8">
            <span>© 2026 企智搭 · 数字伙伴平台. All rights reserved.</span>
            <span>本页面为产品演示站点，数据与定价仅作展示。</span>
          </div>
        </div>
      </footer>

      {/* ================= 回到顶部 ================= */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="回到顶部"
        className={cn(
          'fixed bottom-6 right-6 z-40 grid h-11 w-11 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface-1)] text-[var(--text-secondary)] shadow-[var(--shadow-lg)] transition-all duration-300 hover:-translate-y-0.5 hover:text-[var(--brand)]',
          showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </div>
  );
}