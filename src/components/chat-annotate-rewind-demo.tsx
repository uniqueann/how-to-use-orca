'use client';

import { useState } from 'react';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Bot,
  BoxSelect,
  Check,
  CheckCircle2,
  FileCode2,
  GitBranch,
  GitFork,
  History,
  Image as ImageIcon,
  Layers,
  MapPin,
  MessageSquare,
  Plug,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';

export interface ChatAnnotateRewindDemoProps {
  lang?: 'zh' | 'en';
}

type DemoTab = 'annotate' | 'rewind';
type AnnotateTool = 'pin' | 'box';
type ChatMode = 'build' | 'plan';
type EffortLevel = 'low' | 'medium' | 'high';
type HotspotId = 'nav-contrast' | 'card-padding' | 'price-badge';
type TimelineNodeId = 'turn-1' | 'turn-2' | 'main' | 'fork-a' | 'fork-b';

interface HotspotSpec {
  id: HotspotId;
  num: 1 | 2 | 3;
  title: { zh: string; en: string };
  targetFile: string;
  defaultNote: { zh: string; en: string };
  patchLine: { zh: string; en: string };
  planStep: { zh: string; en: string };
}

interface McpServerItem {
  name: string;
  tools: number;
  status: 'connected' | 'ready';
  scope: { zh: string; en: string };
}

interface TimelineChatMsg {
  role: 'user' | 'assistant';
  turnLabel: string;
  text: { zh: string; en: string };
  fileTag?: string;
}

interface TimelineDiffFile {
  path: string;
  status: 'added' | 'modified';
  summary: { zh: string; en: string };
  lines: { type: 'add' | 'del' | 'context'; code: string }[];
}

interface TimelineSnapshot {
  id: TimelineNodeId;
  title: { zh: string; en: string };
  branchLabel: { zh: string; en: string };
  summary: { zh: string; en: string };
  messages: TimelineChatMsg[];
  files: TimelineDiffFile[];
}

const HOTSPOTS: HotspotSpec[] = [
  {
    id: 'nav-contrast',
    num: 1,
    title: { zh: '#1 导航栏对比度', en: '#1 Nav Contrast' },
    targetFile: 'src/components/Navbar.tsx',
    defaultNote: {
      zh: '顶部导航链接颜色过暗（对比度不足 2.4:1），请提升前景字色对比度。',
      en: 'Top nav links are too dim (< 2.4:1 contrast). Raise foreground contrast for readability.',
    },
    patchLine: {
      zh: 'Navbar.tsx: text-slate-400/50 → text-slate-800 dark:text-slate-100（对比度提升至 11.2:1）',
      en: 'Navbar.tsx: text-slate-400/50 -> text-slate-800 dark:text-slate-100 (11.2:1 contrast)',
    },
    planStep: {
      zh: '1. 调整 Navbar.tsx 链接 token，确保浅色/深色模式下均达到 WCAG AA 以上对比度。',
      en: '1. Update Navbar.tsx link tokens to clear WCAG AA contrast in both light and dark themes.',
    },
  },
  {
    id: 'card-padding',
    num: 2,
    title: { zh: '#2 卡片内边距', en: '#2 Card Padding' },
    targetFile: 'src/components/PricingCard.tsx',
    defaultNote: {
      zh: '主内容卡片上下左右内边距不均（顶部贴边、底部留白过大），统一改为对称 p-4。',
      en: 'Card padding is uneven (cramped top, oversized bottom). Normalize to balanced p-4 spacing.',
    },
    patchLine: {
      zh: 'PricingCard.tsx: pt-1.5 pb-6 px-2 → p-4 gap-3（四边均匀呼吸感）',
      en: 'PricingCard.tsx: pt-1.5 pb-6 px-2 -> p-4 gap-3 (balanced 16px rhythm)',
    },
    planStep: {
      zh: '2. 重构 PricingCard.tsx 容器类名为 p-4 与 gap-3，对齐标题与正文垂直节奏。',
      en: '2. Normalize PricingCard.tsx container to p-4 and gap-3 for uniform vertical rhythm.',
    },
  },
  {
    id: 'price-badge',
    num: 3,
    title: { zh: '#3 价格徽章对齐', en: '#3 Price Badge Alignment' },
    targetFile: 'src/components/PriceBadge.tsx',
    defaultNote: {
      zh: 'PRO 价格徽章绝对定位偏移且倾斜，请改回卡片标题行内水平对齐。',
      en: 'PRO price badge is crooked and clipping the corner. Align inline inside the card header row.',
    },
    patchLine: {
      zh: 'PriceBadge.tsx: 移除 -top-2 rotate-6，改为 flex items-center justify-between 行内对齐',
      en: 'PriceBadge.tsx: removed -top-2 rotate-6, aligned inline via flex items-center justify-between',
    },
    planStep: {
      zh: '3. 将 PriceBadge 移入卡片标题栏 Flex 行末尾，移除绝对定位偏移。',
      en: '3. Move PriceBadge into the card header flex row and drop absolute rotation offset.',
    },
  },
];

const MCP_SERVERS: McpServerItem[] = [
  {
    name: 'playwright',
    tools: 14,
    status: 'connected',
    scope: { zh: '截图与 DOM 校验', en: 'Screenshots & DOM checks' },
  },
  {
    name: 'figma-context',
    tools: 6,
    status: 'connected',
    scope: { zh: '设计 Token 读取', en: 'Design token inspection' },
  },
  {
    name: 'github',
    tools: 9,
    status: 'ready',
    scope: { zh: 'PR 与 Issue 上下文', en: 'PR & issue context' },
  },
];

const TIMELINE_SNAPSHOTS: Record<TimelineNodeId, TimelineSnapshot> = {
  'turn-1': {
    id: 'turn-1',
    title: { zh: 'Turn 1: Base Auth API', en: 'Turn 1: Base Auth API' },
    branchLabel: { zh: '检查点 · Turn 1', en: 'Checkpoint · Turn 1' },
    summary: {
      zh: '仅包含基础登录接口与用户校验骨架，尚未引入有状态或无状态 Token 策略。',
      en: 'Base login handler & credential verifier only — before session storage choices.',
    },
    messages: [
      {
        role: 'user',
        turnLabel: 'Turn 1',
        text: {
          zh: '先搭建基础的 `/api/auth/login` 校验接口，暂时只返回已校验的用户 ID。',
          en: 'Scaffold the base `/api/auth/login` credential verifier returning the verified userId.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Turn 1',
        text: {
          zh: '已创建 `src/auth/api.ts`，完成邮箱密码校验与基础错误码返回，等待确认会话存储方案。',
          en: 'Created `src/auth/api.ts` with password verification and typed errors. Ready for session layer.',
        },
        fileTag: 'src/auth/api.ts (+42 -0)',
      },
    ],
    files: [
      {
        path: 'src/auth/api.ts',
        status: 'added',
        summary: { zh: 'Turn 1 基础校验骨架', en: 'Turn 1 base credential handler' },
        lines: [
          { type: 'add', code: 'export async function verifyLogin(email: string, password: string) {' },
          { type: 'add', code: '  const user = await db.users.findUnique({ where: { email } });' },
          { type: 'add', code: '  return verifyPassword(password, user.hash) ? { userId: user.id } : null;' },
          { type: 'add', code: '}' },
        ],
      },
    ],
  },
  'turn-2': {
    id: 'turn-2',
    title: { zh: 'Turn 2: Session Token', en: 'Turn 2: Session Token' },
    branchLabel: { zh: '主干 · Turn 2', en: 'Trunk · Turn 2' },
    summary: {
      zh: '在 Turn 1 基础上抽离 Session Token 签发与 Cookie 策略接口。',
      en: 'Added abstract session token issuer & HttpOnly cookie helper on top of Turn 1.',
    },
    messages: [
      {
        role: 'user',
        turnLabel: 'Turn 1',
        text: {
          zh: '先搭建基础的 `/api/auth/login` 校验接口。',
          en: 'Scaffold the base `/api/auth/login` credential verifier.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Turn 1',
        text: {
          zh: '已创建 `src/auth/api.ts` 基础校验骨架。',
          en: 'Created `src/auth/api.ts` base handler.',
        },
        fileTag: 'src/auth/api.ts',
      },
      {
        role: 'user',
        turnLabel: 'Turn 2',
        text: {
          zh: '抽象 Session Token 生成器并写入 HttpOnly Cookie。',
          en: 'Extract a Session Token helper and set an HttpOnly cookie.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Turn 2',
        text: {
          zh: '已新增 `src/auth/session.ts`，定义 `issueSessionToken()` 与 Cookie 属性。',
          en: 'Added `src/auth/session.ts` defining `issueSessionToken()` and cookie defaults.',
        },
        fileTag: 'src/auth/session.ts (+38 -4)',
      },
    ],
    files: [
      {
        path: 'src/auth/api.ts',
        status: 'modified',
        summary: { zh: '接入 issueSessionToken', en: 'Wired issueSessionToken()' },
        lines: [
          { type: 'context', code: '  const verified = await verifyPassword(password, user.hash);' },
          { type: 'add', code: '  return issueSessionToken(user.id);' },
        ],
      },
      {
        path: 'src/auth/session.ts',
        status: 'added',
        summary: { zh: 'Turn 2 会话令牌模块', en: 'Turn 2 session token module' },
        lines: [
          { type: 'add', code: 'export function issueSessionToken(userId: string) {' },
          { type: 'add', code: '  return { token: crypto.randomUUID(), httpOnly: true, userId };' },
          { type: 'add', code: '}' },
        ],
      },
    ],
  },
  main: {
    id: 'main',
    title: { zh: 'Main: Redis Store', en: 'Main: Redis Store' },
    branchLabel: { zh: '当前分支 · Main', en: 'Current · Main' },
    summary: {
      zh: 'Turn 3（Main）：采用 Redis 有状态存储，支持即时吊销会话与多端登出。',
      en: 'Turn 3 (Main): Stateful Redis store enabling instant session revocation.',
    },
    messages: [
      {
        role: 'user',
        turnLabel: 'Turn 1 → 2',
        text: {
          zh: '已完成基础登录校验 + Session Token Cookie 封装。',
          en: 'Completed base login API + Session Token cookie wrapper.',
        },
      },
      {
        role: 'user',
        turnLabel: 'Turn 3 · Main',
        text: {
          zh: '把 Session 持久化到 Redis，支持主动踢下线。',
          en: 'Persist sessions in Redis so admins can revoke active sessions.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Turn 3 · Main',
        text: {
          zh: '已在 Main 分支写入 `src/lib/redis-store.ts`，设置 7 天 TTL 与 `revokeSession()`。',
          en: 'Implemented `src/lib/redis-store.ts` on Main with 7d TTL and `revokeSession()`.',
        },
        fileTag: 'src/lib/redis-store.ts (+64 -9)',
      },
    ],
    files: [
      {
        path: 'src/auth/api.ts',
        status: 'modified',
        summary: { zh: '基础校验（Turn 1）', en: 'Base verifier (Turn 1)' },
        lines: [
          { type: 'context', code: 'export async function verifyLogin(email: string, password: string) {' },
          { type: 'add', code: '  return saveRedisSession(user.id);' },
        ],
      },
      {
        path: 'src/auth/session.ts',
        status: 'added',
        summary: { zh: 'Cookie 封装（Turn 2）', en: 'Cookie helper (Turn 2)' },
        lines: [
          { type: 'add', code: 'export const COOKIE_OPTS = { httpOnly: true, sameSite: "lax" };' },
        ],
      },
      {
        path: 'src/lib/redis-store.ts',
        status: 'added',
        summary: { zh: 'Redis 存储层（Main Turn 3）', en: 'Redis store (Main Turn 3)' },
        lines: [
          { type: 'add', code: 'export async function saveRedisSession(userId: string) {' },
          { type: 'add', code: '  await redis.set(`sid:${id}`, userId, { ex: 604800 });' },
          { type: 'add', code: '}' },
        ],
      },
    ],
  },
  'fork-a': {
    id: 'fork-a',
    title: { zh: 'Fork A: JWT Stateless', en: 'Fork A: JWT Stateless' },
    branchLabel: { zh: '实验分支 · Fork A', en: 'Alternate · Fork A' },
    summary: {
      zh: '从 Turn 2 分叉对比无状态 EdDSA JWT，零 Redis 依赖、复用同一 Worktree。',
      en: 'Forked from Turn 2 to test stateless EdDSA JWT with zero Redis dependency in the same worktree.',
    },
    messages: [
      {
        role: 'user',
        turnLabel: 'Turn 1 → 2',
        text: {
          zh: '已完成基础登录校验 + Session Token Cookie 封装。',
          en: 'Completed base login API + Session Token cookie wrapper.',
        },
      },
      {
        role: 'user',
        turnLabel: 'Fork A',
        text: {
          zh: '从 Turn 2 分叉一条实验对话：改用无状态 EdDSA JWT，看看边缘节点延迟表现。',
          en: 'Fork from Turn 2: try stateless EdDSA JWT instead of Redis for edge latency.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Fork A',
        text: {
          zh: '已在 Fork A 新增 `src/auth/jwt.ts`（无状态签名与验签），Main 对话分支完整保留未受覆盖。',
          en: 'Added `src/auth/jwt.ts` on Fork A without overwriting the Main Redis branch.',
        },
        fileTag: 'src/auth/jwt.ts (+51 -6)',
      },
    ],
    files: [
      {
        path: 'src/auth/api.ts',
        status: 'modified',
        summary: { zh: '基础校验（Turn 1）', en: 'Base verifier (Turn 1)' },
        lines: [
          { type: 'context', code: 'export async function verifyLogin(email: string, password: string) {' },
          { type: 'add', code: '  return signStatelessJwt(user.id);' },
        ],
      },
      {
        path: 'src/auth/session.ts',
        status: 'added',
        summary: { zh: 'Cookie 封装（Turn 2）', en: 'Cookie helper (Turn 2)' },
        lines: [
          { type: 'add', code: 'export const COOKIE_OPTS = { httpOnly: true, sameSite: "strict" };' },
        ],
      },
      {
        path: 'src/auth/jwt.ts',
        status: 'added',
        summary: { zh: 'EdDSA JWT 模块（Fork A）', en: 'EdDSA JWT module (Fork A)' },
        lines: [
          { type: 'add', code: 'export async function signStatelessJwt(sub: string) {' },
          { type: 'add', code: '  return new SignJWT({ sub }).setProtectedHeader({ alg: "EdDSA" }).sign(key);' },
          { type: 'add', code: '}' },
        ],
      },
    ],
  },
  'fork-b': {
    id: 'fork-b',
    title: { zh: 'Fork B: Edge Passkey', en: 'Fork B: Edge Passkey' },
    branchLabel: { zh: '从 Turn 1 新建分叉', en: 'Forked from Turn 1' },
    summary: {
      zh: '直接从 Turn 1 分叉探索 WebAuthn Passkey，原 Worktree 与 Main / Fork A 完整保留。',
      en: 'Branched directly from Turn 1 for WebAuthn Passkey exploration; Main & Fork A stay intact.',
    },
    messages: [
      {
        role: 'user',
        turnLabel: 'Turn 1',
        text: {
          zh: '先搭建基础的 `/api/auth/login` 校验接口。',
          en: 'Scaffold the base `/api/auth/login` credential verifier.',
        },
      },
      {
        role: 'user',
        turnLabel: 'Fork B (from Turn 1)',
        text: {
          zh: '跳过 Turn 2 的传统 Session，直接基于 Turn 1 接入 WebAuthn Passkey 挑战签名！',
          en: 'Skip Turn 2 cookies and branch straight from Turn 1 to try WebAuthn Passkey challenges.',
        },
      },
      {
        role: 'assistant',
        turnLabel: 'Fork B',
        text: {
          zh: '已从 Turn 1 分叉创建 Fork B，生成 `src/auth/passkey.ts`。当前 Worktree 目录与 Main 对话历史均未丢失。',
          en: 'Forked from Turn 1 into Fork B and drafted `src/auth/passkey.ts`. Worktree & Main remain intact.',
        },
        fileTag: 'src/auth/passkey.ts (+47 -0)',
      },
    ],
    files: [
      {
        path: 'src/auth/api.ts',
        status: 'added',
        summary: { zh: '继承自 Turn 1 检查点', en: 'Inherited from Turn 1 checkpoint' },
        lines: [
          { type: 'context', code: 'export async function verifyLogin(email: string, password: string) {' },
          { type: 'add', code: '  return verifyPasskeyAssertion(challenge, assertion);' },
        ],
      },
      {
        path: 'src/auth/passkey.ts',
        status: 'added',
        summary: { zh: 'WebAuthn 挑战校验（Fork B）', en: 'WebAuthn verifier (Fork B)' },
        lines: [
          { type: 'add', code: 'export async function verifyPasskeyAssertion(challenge: string, res: unknown) {' },
          { type: 'add', code: '  return verifyAuthenticationResponse({ expectedChallenge: challenge, response: res });' },
          { type: 'add', code: '}' },
        ],
      },
    ],
  },
};

export function ChatAnnotateRewindDemo({ lang }: ChatAnnotateRewindDemoProps) {
  const { locale } = useI18n();
  const resolvedLang: 'zh' | 'en' = lang ?? (locale === 'en' ? 'en' : 'zh');
  const isZh = resolvedLang === 'zh';

  // Top-level demo tab
  const [activeTab, setActiveTab] = useState<DemoTab>('annotate');

  // Tab 1: Annotate Images in Chat state
  const [annotateTool, setAnnotateTool] = useState<AnnotateTool>('pin');
  const [chatMode, setChatMode] = useState<ChatMode>('build');
  const [effort, setEffort] = useState<EffortLevel>('high');
  const [mcpOpen, setMcpOpen] = useState<boolean>(false);
  const [droppedIds, setDroppedIds] = useState<HotspotId[]>(['nav-contrast']);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotId>('nav-contrast');
  const [notes, setNotes] = useState<Partial<Record<HotspotId, string>>>({});
  const [submittedTurn, setSubmittedTurn] = useState<{
    ids: HotspotId[];
    mode: ChatMode;
    effort: EffortLevel;
    tool: AnnotateTool;
    notesSnapshot: Record<HotspotId, string>;
  } | null>(null);

  // Tab 2: Fork & Rewind Timeline state
  const [selectedNode, setSelectedNode] = useState<TimelineNodeId>('main');
  const [hasForkB, setHasForkB] = useState<boolean>(false);
  const [rewoundToTurn1, setRewoundToTurn1] = useState<boolean>(false);

  const effortIndex = effort === 'low' ? 0 : effort === 'medium' ? 1 : 2;
  const effortLabel =
    effort === 'low'
      ? isZh
        ? 'Low'
        : 'Low'
      : effort === 'medium'
        ? 'Medium'
        : 'High';

  const getNoteText = (id: HotspotId): string => {
    const custom = notes[id];
    if (custom !== undefined) return custom;
    const spec = HOTSPOTS.find((h) => h.id === id);
    return spec ? (isZh ? spec.defaultNote.zh : spec.defaultNote.en) : '';
  };

  const handleHotspotClick = (id: HotspotId) => {
    if (!droppedIds.includes(id)) {
      setDroppedIds((prev) => [...prev, id]);
    }
    setSelectedHotspot(id);
  };

  const handleRemovePin = (id: HotspotId) => {
    setDroppedIds((prev) => {
      const next = prev.filter((item) => item !== id);
      if (selectedHotspot === id && next.length > 0) {
        setSelectedHotspot(next[0]);
      }
      return next;
    });
  };

  const handleSendAnnotated = () => {
    if (droppedIds.length === 0) return;
    const snapshot: Record<HotspotId, string> = {
      'nav-contrast': getNoteText('nav-contrast').trim(),
      'card-padding': getNoteText('card-padding').trim(),
      'price-badge': getNoteText('price-badge').trim(),
    };
    setSubmittedTurn({
      ids: [...droppedIds],
      mode: chatMode,
      effort,
      tool: annotateTool,
      notesSnapshot: snapshot,
    });
  };

  const handleSwitchPlanToBuild = () => {
    if (!submittedTurn) return;
    setChatMode('build');
    setSubmittedTurn({ ...submittedTurn, mode: 'build' });
  };

  const handleResetAnnotate = () => {
    setSubmittedTurn(null);
    setDroppedIds(['nav-contrast']);
    setSelectedHotspot('nav-contrast');
    setNotes({});
    setChatMode('build');
    setEffort('high');
    setAnnotateTool('pin');
  };

  const isPatched = Boolean(submittedTurn && submittedTurn.mode === 'build');
  const isHotspotPatched = (id: HotspotId) =>
    Boolean(isPatched && submittedTurn?.ids.includes(id));

  // Tab 2 handlers
  const handleForkFromTurn1 = () => {
    setRewoundToTurn1(false);
    setHasForkB(true);
    setSelectedNode('fork-b');
  };

  const handleRewindToTurn1 = () => {
    setRewoundToTurn1(true);
    setSelectedNode('turn-1');
  };

  const handleSelectTimelineNode = (nodeId: TimelineNodeId) => {
    if (rewoundToTurn1 && nodeId !== 'turn-1') {
      setRewoundToTurn1(false);
    }
    setSelectedNode(nodeId);
  };

  const handleResetTimeline = () => {
    setHasForkB(false);
    setRewoundToTurn1(false);
    setSelectedNode('main');
  };

  const activeSnapshot = TIMELINE_SNAPSHOTS[rewoundToTurn1 ? 'turn-1' : selectedNode];

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-lg shadow-slate-950/5 dark:shadow-black/40">
      {/* Window Chrome + Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/60 px-3.5 py-2.5 dark:bg-[#0D0F14]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#FF5F56]" />
            <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="size-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-fd-foreground">
            <MessageSquare className="size-3.5 shrink-0 text-fd-primary" />
            <span className="truncate">Orca Structured Chat</span>
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-700 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/12 dark:text-[#7DD3FC]">
              v1.4.292
            </span>
          </div>
        </div>

        {/* Two superpower tabs */}
        <div
          role="tablist"
          aria-label={isZh ? 'Structured Chat 功能切换' : 'Structured Chat superpowers'}
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-fd-border bg-fd-card p-1 dark:bg-[#16181F]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'annotate'}
            onClick={() => setActiveTab('annotate')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === 'annotate'
                ? 'bg-fd-primary text-fd-primary-foreground shadow-xs'
                : 'text-fd-muted-foreground hover:text-fd-foreground'
            }`}
          >
            <ImageIcon className="size-3.5 shrink-0" />
            <span>
              {isZh ? '截图批注 (Annotate)' : 'Annotate Images'}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'rewind'}
            onClick={() => setActiveTab('rewind')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === 'rewind'
                ? 'bg-fd-primary text-fd-primary-foreground shadow-xs'
                : 'text-fd-muted-foreground hover:text-fd-foreground'
            }`}
          >
            <GitFork className="size-3.5 shrink-0" />
            <span>
              {isZh ? '分叉与回溯 (Fork & Rewind)' : 'Fork & Rewind'}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: Annotate Images in Chat */}
      {activeTab === 'annotate' ? (
        <div>
          {/* Chat Composer Toolbar */}
          <div className="space-y-2.5 border-b border-fd-border bg-fd-muted/35 px-3.5 py-2.5 dark:bg-[#0B0C10]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {/* Annotate Image Mode: Drop Pin vs Draw Box */}
                <div
                  role="group"
                  aria-label={isZh ? '图片批注模式' : 'Annotate Image mode'}
                  className="inline-flex items-center rounded-lg border border-fd-border bg-fd-card p-0.5 dark:bg-[#16181F]"
                >
                  <button
                    type="button"
                    onClick={() => setAnnotateTool('pin')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      annotateTool === 'pin'
                        ? 'bg-sky-500/15 text-sky-700 dark:bg-[#38BDF8]/20 dark:text-[#7DD3FC]'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    <MapPin className="size-3" />
                    Drop Pin
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnotateTool('box')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      annotateTool === 'box'
                        ? 'bg-sky-500/15 text-sky-700 dark:bg-[#38BDF8]/20 dark:text-[#7DD3FC]'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    <BoxSelect className="size-3" />
                    Draw Box
                  </button>
                </div>

                {/* Build vs Plan Toggle */}
                <div
                  role="group"
                  aria-label={isZh ? '执行模式 Build 与 Plan' : 'Build or Plan mode'}
                  className="inline-flex items-center rounded-lg border border-fd-border bg-fd-card p-0.5 dark:bg-[#16181F]"
                >
                  <button
                    type="button"
                    onClick={() => setChatMode('build')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      chatMode === 'build'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:bg-[#34D399]/20 dark:text-[#34D399]'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    <Wrench className="size-3" />
                    Build
                  </button>
                  <button
                    type="button"
                    onClick={() => setChatMode('plan')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      chatMode === 'plan'
                        ? 'bg-amber-500/15 text-amber-700 dark:bg-[#FCD34D]/20 dark:text-[#FCD34D]'
                        : 'text-fd-muted-foreground hover:text-fd-foreground'
                    }`}
                  >
                    <Layers className="size-3" />
                    Plan
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Effort Slider */}
                <div className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-card px-2.5 py-1 dark:bg-[#16181F]">
                  <SlidersHorizontal className="size-3 text-fd-primary" />
                  <span className="text-[11px] font-medium text-fd-muted-foreground">
                    {isZh ? '推理强度' : 'Effort'}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={1}
                    value={effortIndex}
                    aria-label={isZh ? '推理强度 Effort' : 'Reasoning Effort'}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setEffort(v === 0 ? 'low' : v === 1 ? 'medium' : 'high');
                    }}
                    className="h-1.5 w-14 cursor-pointer accent-sky-500"
                  />
                  <span className="min-w-[44px] font-mono text-[11px] font-semibold text-fd-foreground">
                    {effortLabel}
                  </span>
                </div>

                {/* /mcp Quick Check Pill */}
                <button
                  type="button"
                  onClick={() => setMcpOpen((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                    mcpOpen
                      ? 'border-fd-primary bg-fd-primary/15 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/18 dark:text-[#7DD3FC]'
                      : 'border-fd-border bg-fd-card text-fd-foreground hover:border-fd-primary/40'
                  }`}
                >
                  <Plug className="size-3 text-emerald-600 dark:text-[#34D399]" />
                  <span>/mcp</span>
                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.2 text-[10px] text-emerald-700 dark:bg-[#34D399]/18 dark:text-[#34D399]">
                    3
                  </span>
                </button>
              </div>
            </div>

            {/* Inline /mcp Preflight Inspector */}
            {mcpOpen ? (
              <div className="rounded-lg border border-fd-primary/35 bg-fd-card p-2.5 text-xs dark:border-[#38BDF8]/30 dark:bg-[#111217]">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-fd-primary">
                    /mcp ·{' '}
                    {isZh
                      ? '首条消息前检查活跃 MCP 服务'
                      : 'Active MCP servers checked before first message'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMcpOpen(false)}
                    aria-label={isZh ? '关闭 MCP 面板' : 'Close MCP inspector'}
                    className="cursor-pointer rounded p-0.5 text-fd-muted-foreground hover:text-fd-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {MCP_SERVERS.map((srv) => (
                    <div
                      key={srv.name}
                      className="flex items-center justify-between gap-2 rounded-md border border-fd-border bg-fd-muted/40 px-2.5 py-1.5 dark:bg-[#16181F]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono text-[11px] font-semibold text-fd-foreground">
                          {srv.name}
                        </div>
                        <div className="truncate text-[10px] text-fd-muted-foreground">
                          {isZh ? srv.scope.zh : srv.scope.en}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                        {srv.tools}t
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Main 2-column Interactive Area */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left: Simulated Orca Chat Transcript with Uploaded UI Screenshot */}
            <div className="space-y-3 border-b border-fd-border p-3.5 lg:border-r lg:border-b-0 dark:bg-[#111217]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-fd-muted-foreground">
                <span>
                  {isZh
                    ? '点击截图中的 3 个热点区域即可落点批注'
                    : 'Click any of the 3 hotspots on the uploaded screenshot to annotate'}
                </span>
                <span className="font-mono text-fd-primary">
                  pricing-preview.png
                </span>
              </div>

              {/* Chat Bubble with Uploaded Screenshot */}
              <div className="rounded-xl border border-fd-border bg-fd-muted/35 p-3 dark:bg-[#16181F]">
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-fd-foreground">
                    <User className="size-3.5 text-fd-primary" />
                    {isZh ? '已上传截图 · Annotate Image' : 'Uploaded Screenshot · Annotate Image'}
                  </span>
                  <span className="rounded bg-fd-card px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground border border-fd-border">
                    {annotateTool === 'pin' ? 'Drop Pin' : 'Draw Box'}
                  </span>
                </div>

                {/* Mock UI Screenshot Container */}
                <div className="overflow-hidden rounded-lg border border-fd-border bg-slate-50 shadow-inner dark:bg-[#0B0C10]">
                  {/* Mock Browser Top Bar */}
                  <div className="flex items-center justify-between border-b border-fd-border bg-slate-100/80 px-2.5 py-1.5 text-[10px] text-fd-muted-foreground dark:bg-[#0D0F14]">
                    <span className="font-mono">localhost:3003/pricing</span>
                    {isPatched ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-700 dark:bg-[#34D399]/15 dark:text-[#34D399]">
                        <Check className="size-2.5" />
                        {isZh ? '已实时应用补丁' : 'Live Patched'}
                      </span>
                    ) : (
                      <span>{isZh ? '点击热点落点' : 'Click hotspots'}</span>
                    )}
                  </div>

                  <div className="space-y-3 p-3">
                    {/* HOTSPOT #1: Nav Contrast */}
                    <button
                      type="button"
                      onClick={() => handleHotspotClick('nav-contrast')}
                      className={`relative block w-full cursor-pointer rounded-lg px-2.5 py-2 text-left transition-all ${
                        droppedIds.includes('nav-contrast')
                          ? annotateTool === 'box'
                            ? selectedHotspot === 'nav-contrast'
                              ? 'border-2 border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/20 dark:border-[#38BDF8]'
                              : 'border-2 border-dashed border-sky-500/75 bg-sky-500/5 dark:border-[#38BDF8]/75'
                            : selectedHotspot === 'nav-contrast'
                              ? 'border border-sky-500/60 bg-sky-500/8'
                              : 'border border-fd-border bg-white/80 dark:bg-[#141720]'
                          : 'border border-dashed border-fd-border bg-white/80 hover:border-sky-500/60 dark:bg-[#141720]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                          Acme Cloud
                        </span>
                        <div
                          className={`flex items-center gap-2.5 text-[10px] font-medium ${
                            isHotspotPatched('nav-contrast')
                              ? 'text-slate-800 dark:text-slate-100'
                              : 'text-slate-400/55 dark:text-slate-600/60'
                          }`}
                        >
                          <span>Features</span>
                          <span>Pricing</span>
                          <span>Docs</span>
                        </div>
                      </div>

                      {/* Pin or Box Tag #1 */}
                      {droppedIds.includes('nav-contrast') ? (
                        annotateTool === 'pin' ? (
                          <span
                            className={`absolute -top-2 -right-2 inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${
                              selectedHotspot === 'nav-contrast'
                                ? 'bg-sky-500 text-white ring-2 ring-sky-300 dark:bg-[#38BDF8] dark:text-slate-950'
                                : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950'
                            }`}
                          >
                            1
                          </span>
                        ) : (
                          <span className="absolute -top-2.5 left-2 rounded bg-sky-500 px-1.5 py-0.2 font-mono text-[9px] font-bold text-white dark:bg-[#38BDF8] dark:text-slate-950">
                            #1 Nav
                          </span>
                        )
                      ) : (
                        <span className="absolute -top-2 right-2 rounded-full border border-dashed border-sky-500/60 bg-fd-card px-1.5 py-0.2 font-mono text-[9px] text-sky-600 dark:text-[#7DD3FC]">
                          + #1
                        </span>
                      )}
                    </button>

                    {/* Mock Pricing Card containing HOTSPOT #2 (Card Padding) & HOTSPOT #3 (Price Badge Alignment) */}
                    <div
                      className={`relative rounded-lg border border-fd-border bg-white shadow-xs transition-all dark:bg-[#141720] ${
                        isHotspotPatched('card-padding')
                          ? 'p-4'
                          : 'px-2 pt-1.5 pb-6'
                      } ${
                        droppedIds.includes('card-padding')
                          ? annotateTool === 'box'
                            ? selectedHotspot === 'card-padding'
                              ? 'border-2 border-amber-500 bg-amber-500/8 ring-2 ring-amber-500/20'
                              : 'border-2 border-dashed border-amber-500/70 bg-amber-500/5'
                            : selectedHotspot === 'card-padding'
                              ? 'ring-2 ring-amber-500/50'
                              : ''
                          : 'hover:ring-1 hover:ring-amber-500/40'
                      }`}
                    >
                      {/* Sibling click layer for HOTSPOT #2 (avoids nested interactive elements) */}
                      <button
                        type="button"
                        onClick={() => handleHotspotClick('card-padding')}
                        aria-label={isZh ? '标注 #2 卡片内边距' : 'Annotate #2 Card Padding'}
                        className="absolute inset-0 z-0 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      />

                      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            Team Parallel Plan
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
                            {isZh ? '隔离 Worktree + 无限本地代理' : 'Isolated worktrees + local agents'}
                          </div>
                        </div>

                        {/* HOTSPOT #3: Price Badge Alignment */}
                        <button
                          type="button"
                          onClick={() => handleHotspotClick('price-badge')}
                          className={`pointer-events-auto relative z-20 shrink-0 cursor-pointer rounded-md px-2 py-1 text-[10px] font-bold transition-all ${
                            isHotspotPatched('price-badge')
                              ? 'bg-emerald-500/15 text-emerald-700 dark:bg-[#34D399]/20 dark:text-[#34D399]'
                              : '-mt-3 mr-1 rotate-6 bg-amber-500/20 text-amber-800 dark:bg-[#FCD34D]/20 dark:text-[#FCD34D]'
                          } ${
                            droppedIds.includes('price-badge')
                              ? annotateTool === 'box'
                                ? selectedHotspot === 'price-badge'
                                  ? 'ring-2 ring-emerald-500'
                                  : 'ring-1 ring-dashed ring-emerald-500'
                                : selectedHotspot === 'price-badge'
                                  ? 'ring-2 ring-emerald-500'
                                  : ''
                              : ''
                          }`}
                        >
                          $29/mo · PRO
                          {droppedIds.includes('price-badge') ? (
                            annotateTool === 'pin' ? (
                              <span
                                className={`absolute -top-2 -right-2 inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${
                                  selectedHotspot === 'price-badge'
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950'
                                }`}
                              >
                                3
                              </span>
                            ) : (
                              <span className="absolute -bottom-3 right-0 rounded bg-emerald-500 px-1 py-0.2 font-mono text-[9px] font-bold text-white dark:text-slate-950">
                                #3
                              </span>
                            )
                          ) : (
                            <span className="ml-1 font-mono text-[9px] opacity-80">
                              (+#3)
                            </span>
                          )}
                        </button>
                      </div>

                      <div className="pointer-events-none relative z-10 mt-2.5 flex items-center justify-between gap-2 border-t border-fd-border/60 pt-2 text-[10px] text-slate-600 dark:text-slate-400">
                        <span>Multi-repo Task Folders</span>
                        <span className="font-mono text-sky-600 dark:text-[#38BDF8]">
                          {isHotspotPatched('card-padding') ? 'p-4 · balanced' : 'pt-1.5 pb-6'}
                        </span>
                      </div>

                      {/* Pin or Box Tag #2 */}
                      {droppedIds.includes('card-padding') ? (
                        annotateTool === 'pin' ? (
                          <span
                            className={`pointer-events-none absolute -bottom-2 left-3 z-10 inline-flex size-5 items-center justify-center rounded-full text-[10px] font-bold shadow-sm ${
                              selectedHotspot === 'card-padding'
                                ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300'
                                : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950'
                            }`}
                          >
                            2
                          </span>
                        ) : (
                          <span className="pointer-events-none absolute -bottom-2.5 left-2 z-10 rounded bg-amber-500 px-1.5 py-0.2 font-mono text-[9px] font-bold text-slate-950">
                            #2 Padding
                          </span>
                        )
                      ) : (
                        <span className="pointer-events-none absolute right-2 bottom-1 z-10 rounded-full border border-dashed border-amber-500/60 bg-fd-card px-1.5 py-0.2 font-mono text-[9px] text-amber-600 dark:text-[#FCD34D]">
                          + #2
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Hotspot Selector Pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {HOTSPOTS.map((hs) => {
                    const isDropped = droppedIds.includes(hs.id);
                    const isActive = selectedHotspot === hs.id && isDropped;
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => handleHotspotClick(hs.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                          isActive
                            ? 'border-fd-primary bg-fd-primary/15 text-fd-primary dark:border-[#38BDF8] dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]'
                            : isDropped
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:border-[#34D399]/35 dark:text-[#34D399]'
                              : 'border-dashed border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground'
                        }`}
                      >
                        <span>{isZh ? hs.title.zh : hs.title.en}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submitted Annotated User Turn & Simulated Agent Patch Response */}
              {submittedTurn ? (
                <div className="space-y-2.5">
                  {/* Appended User Annotated Message */}
                  <div className="rounded-xl border border-fd-primary/40 bg-fd-primary/8 p-3 text-xs dark:border-[#38BDF8]/35 dark:bg-[#38BDF8]/10">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-fd-foreground">
                        <User className="size-3.5 text-fd-primary" />
                        {isZh ? '你（已附带截图批注）' : 'You (Annotated Message)'}
                      </span>
                      <span className="rounded-full border border-fd-border bg-fd-card px-2 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                        {submittedTurn.mode === 'build' ? 'Build' : 'Plan'} ·{' '}
                        {submittedTurn.effort} ·{' '}
                        {submittedTurn.tool === 'pin' ? 'Pins' : 'Boxes'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {submittedTurn.ids.map((id) => {
                        const spec = HOTSPOTS.find((h) => h.id === id);
                        if (!spec) return null;
                        return (
                          <div key={id} className="flex items-start gap-2 text-[11px]">
                            <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-fd-primary font-mono text-[10px] font-bold text-fd-primary-foreground">
                              {spec.num}
                            </span>
                            <span className="text-fd-foreground">
                              {submittedTurn.notesSnapshot[id]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Simulated Agent Response */}
                  <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3 text-xs dark:border-[#34D399]/35 dark:bg-[#34D399]/10">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-[#34D399]">
                        <Bot className="size-3.5" />
                        {submittedTurn.mode === 'build'
                          ? isZh
                            ? 'Agent 补丁已完成（Build）'
                            : 'Agent Patch Applied (Build)'
                          : isZh
                            ? 'Agent 修改方案（Plan 模式）'
                            : 'Agent Implementation Plan (Plan Mode)'}
                      </span>
                      {submittedTurn.mode === 'plan' ? (
                        <button
                          type="button"
                          onClick={handleSwitchPlanToBuild}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:opacity-90 dark:bg-[#34D399] dark:text-slate-950"
                        >
                          <Sparkles className="size-3" />
                          {isZh ? '切到 Build 执行' : 'Switch to Build'}
                        </button>
                      ) : null}
                    </div>
                    <ul className="space-y-1 font-mono text-[11px] text-emerald-900 dark:text-[#A7F3D0]">
                      {submittedTurn.ids.map((id) => {
                        const spec = HOTSPOTS.find((h) => h.id === id);
                        if (!spec) return null;
                        return (
                          <li key={id} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 size-3 shrink-0" />
                            <span>
                              {submittedTurn.mode === 'build'
                                ? isZh
                                  ? spec.patchLine.zh
                                  : spec.patchLine.en
                                : isZh
                                  ? spec.planStep.zh
                                  : spec.planStep.en}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right: Pin Notes Editor & Send Annotated Message */}
            <div className="flex flex-col justify-between gap-3 p-3.5 dark:bg-[#0D0F14]">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-fd-foreground">
                    {isZh
                      ? `已标记热点 (${droppedIds.length}/3)`
                      : `Pinned Callouts (${droppedIds.length}/3)`}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetAnnotate}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2 py-0.5 text-[11px] text-fd-muted-foreground hover:text-fd-foreground"
                  >
                    <RotateCcw className="size-3" />
                    {isZh ? '重置' : 'Reset'}
                  </button>
                </div>

                {droppedIds.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-fd-border bg-fd-muted/35 p-4 text-center text-xs text-fd-muted-foreground">
                    {isZh
                      ? '请在左侧截面上点击 #1、#2 或 #3 热点以添加批注。'
                      : 'Click hotspot #1, #2, or #3 on the screenshot to drop a pin.'}
                  </div>
                ) : (
                  <>
                    {/* Dropped Pin List */}
                    <div className="space-y-1.5">
                      {droppedIds.map((id) => {
                        const spec = HOTSPOTS.find((h) => h.id === id);
                        if (!spec) return null;
                        const isSelected = selectedHotspot === id;
                        return (
                          <div
                            key={id}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                              isSelected
                                ? 'border-fd-primary bg-fd-primary/10 dark:border-[#38BDF8] dark:bg-[#38BDF8]/12'
                                : 'border-fd-border bg-fd-card hover:border-fd-primary/40'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedHotspot(id)}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                            >
                              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-fd-primary font-mono text-[10px] font-bold text-fd-primary-foreground">
                                {spec.num}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-fd-foreground">
                                  {isZh ? spec.title.zh : spec.title.en}
                                </div>
                                <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                                  {spec.targetFile}
                                </div>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePin(id)}
                              aria-label={isZh ? `移除批注 ${spec.num}` : `Remove pin ${spec.num}`}
                              className="cursor-pointer rounded p-1 text-fd-muted-foreground hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-[#F43F5E]"
                            >
                              <X className="size-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Note Editor for Selected Pin */}
                    {droppedIds.includes(selectedHotspot) ? (
                      <div className="space-y-1.5 rounded-lg border border-fd-border bg-fd-card p-2.5 dark:bg-[#16181F]">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-fd-primary">
                            {isZh
                              ? `编辑热点 #${HOTSPOTS.find((h) => h.id === selectedHotspot)?.num} 说明`
                              : `Edit Note for Pin #${HOTSPOTS.find((h) => h.id === selectedHotspot)?.num}`}
                          </span>
                          <span className="font-mono text-[10px] text-fd-muted-foreground">
                            {HOTSPOTS.find((h) => h.id === selectedHotspot)?.targetFile}
                          </span>
                        </div>
                        <textarea
                          rows={3}
                          value={getNoteText(selectedHotspot)}
                          onChange={(e) =>
                            setNotes((prev) => ({
                              ...prev,
                              [selectedHotspot]: e.target.value,
                            }))
                          }
                          className="w-full rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs text-fd-foreground focus:border-fd-primary focus:outline-none"
                        />
                      </div>
                    ) : null}
                  </>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={droppedIds.length === 0}
                  onClick={handleSendAnnotated}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-opacity ${
                    droppedIds.length === 0
                      ? 'cursor-not-allowed bg-fd-muted text-fd-muted-foreground opacity-60'
                      : 'cursor-pointer bg-fd-primary text-fd-primary-foreground hover:opacity-90'
                  }`}
                >
                  <Send className="size-3.5" />
                  {isZh ? '发送带批注的消息 (Send Annotated Message)' : 'Send Annotated Message'}
                </button>
                <p className="text-[11px] leading-relaxed text-fd-muted-foreground">
                  {isZh
                    ? '截图批注会连同 Build/Plan 与 Effort 设置打包为结构化上下文，直接定位到对应组件源码。'
                    : 'Annotated pins + Build/Plan + Effort level ship together as structured context straight to the component source.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: Fork & Rewind Timeline (v1.4.292) */
        <div>
          {/* Action Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/35 px-3.5 py-2.5 dark:bg-[#0B0C10]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleForkFromTurn1}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/12 px-2.5 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 dark:border-[#38BDF8]/40 dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC]"
              >
                <GitFork className="size-3.5" />
                {isZh ? '从 Turn 1 分叉 (Fork from Turn 1)' : 'Fork from Turn 1'}
              </button>
              <button
                type="button"
                onClick={handleRewindToTurn1}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/12 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:border-[#FCD34D]/40 dark:bg-[#FCD34D]/15 dark:text-[#FCD34D]"
              >
                <History className="size-3.5" />
                {isZh
                  ? '回溯对话 + 文件到 Turn 1'
                  : 'Rewind Chat + Files to Turn 1'}
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetTimeline}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              <RotateCcw className="size-3.5" />
              {isZh ? '重置时间线' : 'Reset'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Left: Interactive Conversation Branch Tree */}
            <div className="space-y-2.5 border-b border-fd-border p-3.5 lg:border-r lg:border-b-0 dark:bg-[#111217]">
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
                <span>
                  {isZh ? '对话分支树 · Branch Tree' : 'Conversation Branch Tree'}
                </span>
                <span className="font-mono text-emerald-700 dark:text-[#34D399]">
                  {hasForkB
                    ? isZh
                      ? 'Worktree 完整保留'
                      : 'Worktree intact'
                    : isZh
                      ? '同一 Worktree'
                      : 'Single worktree'}
                </span>
              </div>

              {/* Tree Nodes */}
              <div className="space-y-2">
                {/* Turn 1 */}
                <button
                  type="button"
                  onClick={() => handleSelectTimelineNode('turn-1')}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    (rewoundToTurn1 || selectedNode === 'turn-1')
                      ? 'border-fd-primary bg-fd-primary/12 dark:border-[#38BDF8] dark:bg-[#38BDF8]/15'
                      : 'border-fd-border bg-fd-card hover:border-fd-primary/40 dark:bg-[#16181F]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-fd-foreground">
                      Turn 1: Base Auth API
                    </div>
                    <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                      src/auth/api.ts · Checkpoint #1
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-fd-muted px-2 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                    root
                  </span>
                </button>

                {/* Fork B directly from Turn 1 when created */}
                {hasForkB ? (
                  <div className="ml-4 border-l-2 border-sky-500/50 pl-3">
                    <button
                      type="button"
                      onClick={() => handleSelectTimelineNode('fork-b')}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        !rewoundToTurn1 && selectedNode === 'fork-b'
                          ? 'border-sky-500 bg-sky-500/12 dark:border-[#38BDF8] dark:bg-[#38BDF8]/15'
                          : 'border-fd-border bg-fd-card hover:border-sky-500/50 dark:bg-[#16181F]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold text-sky-700 dark:text-[#7DD3FC]">
                          <GitFork className="size-3.5 shrink-0" />
                          <span>Fork B: Edge Passkey</span>
                        </div>
                        <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                          {isZh
                            ? '从 Turn 1 新建 · 不丢失 Main/Worktree'
                            : 'Branched from Turn 1 · Worktree kept'}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-700 dark:text-[#7DD3FC]">
                        new
                      </span>
                    </button>
                  </div>
                ) : null}

                {/* Turn 2 */}
                <div className={`ml-4 border-l-2 pl-3 ${rewoundToTurn1 ? 'border-fd-border/40 opacity-50' : 'border-fd-border'}`}>
                  <button
                    type="button"
                    onClick={() => handleSelectTimelineNode('turn-2')}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      !rewoundToTurn1 && selectedNode === 'turn-2'
                        ? 'border-fd-primary bg-fd-primary/12 dark:border-[#38BDF8] dark:bg-[#38BDF8]/15'
                        : 'border-fd-border bg-fd-card hover:border-fd-primary/40 dark:bg-[#16181F]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-fd-foreground">
                        Turn 2: Session Token
                      </div>
                      <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                        src/auth/session.ts · +38 -4
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-fd-muted px-2 py-0.5 font-mono text-[10px] text-fd-muted-foreground">
                      {rewoundToTurn1 ? (isZh ? '已回溯' : 'rewound') : 't2'}
                    </span>
                  </button>

                  {/* Branches off Turn 2: Main vs Fork A */}
                  <div className="mt-2 ml-4 space-y-2 border-l-2 border-fd-border pl-3">
                    <button
                      type="button"
                      onClick={() => handleSelectTimelineNode('main')}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        !rewoundToTurn1 && selectedNode === 'main'
                          ? 'border-emerald-500/60 bg-emerald-500/12 dark:border-[#34D399]/60 dark:bg-[#34D399]/12'
                          : 'border-fd-border bg-fd-card hover:border-fd-primary/40 dark:bg-[#16181F]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold text-fd-foreground">
                          <GitBranch className="size-3.5 shrink-0 text-emerald-600 dark:text-[#34D399]" />
                          <span>Main: Redis Store</span>
                        </div>
                        <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                          src/lib/redis-store.ts
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-[#34D399]">
                        main
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTimelineNode('fork-a')}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        !rewoundToTurn1 && selectedNode === 'fork-a'
                          ? 'border-amber-500/60 bg-amber-500/12 dark:border-[#FCD34D]/60 dark:bg-[#FCD34D]/12'
                          : 'border-fd-border bg-fd-card hover:border-fd-primary/40 dark:bg-[#16181F]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 font-semibold text-fd-foreground">
                          <GitFork className="size-3.5 shrink-0 text-amber-600 dark:text-[#FCD34D]" />
                          <span>Fork A: JWT Stateless</span>
                        </div>
                        <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                          src/auth/jwt.ts
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-700 dark:text-[#FCD34D]">
                        fork-a
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Synchronized Chat Transcript + Workspace File Diff */}
            <div className="space-y-3 p-3.5 dark:bg-[#0D0F14]">
              {rewoundToTurn1 ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/12 px-3 py-2 text-xs text-amber-800 dark:border-[#FCD34D]/35 dark:bg-[#FCD34D]/12 dark:text-[#FCD34D]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <History className="size-3.5 shrink-0" />
                    {isZh
                      ? '已回溯对话 + 工作区文件至 Turn 1（已还原 Turn 2/3 文件变更）'
                      : 'Rewound Chat + Workspace Files to Turn 1 (reverted Turn 2/3 file edits)'}
                  </span>
                </div>
              ) : null}

              {/* Active Branch Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-card px-3 py-2 dark:bg-[#16181F]">
                <div>
                  <div className="text-xs font-semibold text-fd-foreground">
                    {isZh ? activeSnapshot.title.zh : activeSnapshot.title.en}
                  </div>
                  <div className="text-[11px] text-fd-muted-foreground">
                    {isZh ? activeSnapshot.summary.zh : activeSnapshot.summary.en}
                  </div>
                </div>
                <span className="rounded-full border border-fd-border bg-fd-muted px-2 py-0.5 font-mono text-[10px] text-fd-foreground">
                  {isZh ? activeSnapshot.branchLabel.zh : activeSnapshot.branchLabel.en}
                </span>
              </div>

              {/* Chat Transcript Slice */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
                  {isZh ? '当前节点对话记录 · Chat Transcript' : 'Restored Chat Transcript'}
                </div>
                <div className="space-y-1.5 rounded-lg border border-fd-border bg-fd-muted/30 p-2.5 dark:bg-[#111217]">
                  {activeSnapshot.messages.map((msg, idx) => (
                    <div
                      key={`${activeSnapshot.id}-m-${idx}`}
                      className={`rounded-md border px-2.5 py-1.5 text-xs ${
                        msg.role === 'user'
                          ? 'border-fd-primary/30 bg-fd-primary/8 dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/8'
                          : 'border-fd-border bg-fd-card dark:bg-[#16181F]'
                      }`}
                    >
                      <div className="mb-0.5 flex items-center justify-between gap-2 text-[10px] text-fd-muted-foreground">
                        <span className="font-semibold text-fd-foreground">
                          {msg.role === 'user' ? (isZh ? '用户' : 'User') : 'Agent'}
                        </span>
                        <span className="font-mono">{msg.turnLabel}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-fd-foreground">
                        {isZh ? msg.text.zh : msg.text.en}
                      </p>
                      {msg.fileTag ? (
                        <div className="mt-1 font-mono text-[10px] text-emerald-700 dark:text-[#34D399]">
                          {msg.fileTag}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulated Workspace File Diff */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-fd-muted-foreground uppercase">
                  <span>
                    {isZh
                      ? `工作区文件快照 (${activeSnapshot.files.length} files)`
                      : `Workspace File Diff (${activeSnapshot.files.length} files)`}
                  </span>
                  {rewoundToTurn1 ? (
                    <span className="font-mono text-[10px] text-amber-700 dark:text-[#FCD34D]">
                      {isZh ? '仅保留 Turn 1 文件' : 'Restored to Turn 1'}
                    </span>
                  ) : null}
                </div>

                <div className="space-y-2">
                  {activeSnapshot.files.map((file) => (
                    <div
                      key={file.path}
                      className="overflow-hidden rounded-lg border border-fd-border bg-fd-background font-mono text-[11px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/50 px-2.5 py-1.5 dark:bg-[#16181F]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-fd-foreground">
                          <FileCode2 className="size-3.5 text-fd-primary" />
                          {file.path}
                        </span>
                        <span className="text-[10px] text-fd-muted-foreground">
                          {isZh ? file.summary.zh : file.summary.en}
                        </span>
                      </div>
                      <div className="overflow-x-auto p-2 space-y-0.5">
                        {file.lines.map((line, i) => (
                          <div
                            key={`${file.path}-${i}`}
                            className={`whitespace-pre rounded px-1.5 py-0.5 ${
                              line.type === 'add'
                                ? 'bg-emerald-500/10 text-emerald-900 dark:bg-[#34D399]/10 dark:text-[#A7F3D0]'
                                : line.type === 'del'
                                  ? 'bg-rose-500/10 text-rose-900 dark:bg-[#F43F5E]/10 dark:text-[#FECDD3]'
                                  : 'text-fd-muted-foreground'
                            }`}
                          >
                            {line.type === 'add' ? '+ ' : line.type === 'del' ? '- ' : '  '}
                            {line.code}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
