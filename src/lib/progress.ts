'use client';

import { useCallback, useSyncExternalStore } from 'react';

export const PROGRESS_STORAGE_KEY = 'orca-guide-progress-v2';
export const PROGRESS_EVENT = 'orca-progress-change';

export type DocStage =
  | 'beginner'
  | 'daily'
  | 'advanced'
  | 'playbook'
  | 'reference';

export interface DocCatalogItem {
  id: string;
  slug: string;
  zhTitle: string;
  enTitle: string;
  stage: DocStage;
}

export const DOC_CATALOG: readonly DocCatalogItem[] = [
  {
    id: 'index',
    slug: '/docs',
    zhTitle: '认识 Orca 与工具选型',
    enTitle: 'What is Orca & How to Choose',
    stage: 'beginner',
  },
  {
    id: 'install-and-agents',
    slug: '/docs/getting-started/install-and-agents',
    zhTitle: '安装、代理与模型接入',
    enTitle: 'Install, Proxy & Agent Setup',
    stage: 'beginner',
  },
  {
    id: 'first-parallel-run',
    slug: '/docs/getting-started/first-parallel-run',
    zhTitle: '首个并行任务与成本控制',
    enTitle: 'First Parallel Session & Cost Control',
    stage: 'beginner',
  },
  {
    id: 'worktrees-and-pitfalls',
    slug: '/docs/core/worktrees-and-pitfalls',
    zhTitle: 'Worktree 核心与 4 大深坑',
    enTitle: 'Worktrees Deep Dive & Pitfalls',
    stage: 'daily',
  },
  {
    id: 'orca-yaml-and-multirepo',
    slug: '/docs/core/orca-yaml-and-multirepo',
    zhTitle: 'orca.yaml、密钥注入与多仓联动',
    enTitle: 'orca.yaml, Secrets & Multi-Repo',
    stage: 'daily',
  },
  {
    id: 'navigation-and-splits',
    slug: '/docs/core/navigation-and-splits',
    zhTitle: '分屏布局、跳转与会话恢复',
    enTitle: 'Splits, Quick Jump & Session Restore',
    stage: 'daily',
  },
  {
    id: 'editing-and-git',
    slug: '/docs/core/editing-and-git',
    zhTitle: '内置编辑器、查看器与 Git Graph',
    enTitle: 'Editor, Viewers & Git Graph',
    stage: 'daily',
  },
  {
    id: 'diff-and-review',
    slug: '/docs/core/diff-and-review',
    zhTitle: '代码审查与交付闭环',
    enTitle: 'Code Review, Diff Annotate & PRs',
    stage: 'daily',
  },
  {
    id: 'native-chat-and-inbox',
    slug: '/docs/advanced/native-chat-and-inbox',
    zhTitle: 'Native Chat、Activity 收件箱与 Agents Feed',
    enTitle: 'Native Chat, Activity Inbox & Agents Feed',
    stage: 'advanced',
  },
  {
    id: 'design-cli-and-bots',
    slug: '/docs/advanced/design-cli-and-bots',
    zhTitle: 'Design Mode、Chat、CLI 与 Bots',
    enTitle: 'Design Mode, Chat, CLI & Bots',
    stage: 'advanced',
  },
  {
    id: 'bots',
    slug: '/docs/advanced/bots',
    zhTitle: 'Orca Bots：从 Slack 工单到 Worktree 交付',
    enTitle: 'Orca Bots: From Slack to Worktree Delivery',
    stage: 'advanced',
  },
  {
    id: 'plugins-and-browser',
    slug: '/docs/advanced/plugins-and-browser',
    zhTitle: '插件生态（1000+）与浏览器迁移',
    enTitle: 'Plugin Ecosystem (1000+) & Browser Import',
    stage: 'advanced',
  },
  {
    id: 'remote-and-mobile',
    slug: '/docs/advanced/remote-and-mobile',
    zhTitle: 'WSL 2.0、远程开发与手机协同',
    enTitle: 'WSL 2.0, Remote & Mobile',
    stage: 'advanced',
  },
  {
    id: 'real-world-playbooks',
    slug: '/docs/recipes/real-world-playbooks',
    zhTitle: '四大实战剧本（Playbooks）',
    enTitle: 'Real-World Agent Playbooks',
    stage: 'playbook',
  },
  {
    id: 'whats-new',
    slug: '/docs/reference/whats-new',
    zhTitle: '人话版更新雷达 (v1.4.286-313)',
    enTitle: "What's New Radar (v1.4.286-313)",
    stage: 'reference',
  },
  {
    id: 'cheatsheet-and-faq',
    slug: '/docs/reference/cheatsheet-and-faq',
    zhTitle: '速查表、排错与隐私遥测',
    enTitle: 'Cheat Sheet, FAQ & Privacy',
    stage: 'reference',
  },
] as const;

export const VALID_DOC_IDS = new Set(DOC_CATALOG.map((doc) => doc.id));

export const DEFAULT_DOC_TOTALS: Record<string, number> = {
  index: 3,
  'install-and-agents': 4,
  'first-parallel-run': 4,
  'worktrees-and-pitfalls': 4,
  'orca-yaml-and-multirepo': 4,
  'navigation-and-splits': 4,
  'editing-and-git': 5,
  'diff-and-review': 4,
  'native-chat-and-inbox': 5,
  'design-cli-and-bots': 4,
  bots: 6,
  'plugins-and-browser': 5,
  'remote-and-mobile': 4,
  'real-world-playbooks': 4,
  'whats-new': 4,
  'cheatsheet-and-faq': 4,
};

export interface LearningProgressState {
  checked: Record<string, string[]>;
  completedIds: string[];
  totals: Record<string, number>;
}

const EMPTY_PROGRESS: LearningProgressState = {
  checked: {},
  completedIds: [],
  totals: {},
};

let cachedRaw: string | null | undefined;
let cachedSnapshot: LearningProgressState = EMPTY_PROGRESS;

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function parseProgressRaw(raw: string | null): LearningProgressState {
  if (!raw) return EMPTY_PROGRESS;

  try {
    const parsed = JSON.parse(raw) as Partial<LearningProgressState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return EMPTY_PROGRESS;
    }

    const checked: Record<string, string[]> = {};
    if (parsed.checked && typeof parsed.checked === 'object') {
      for (const [docId, items] of Object.entries(parsed.checked)) {
        const cleanItems = normalizeStringArray(items);
        if (cleanItems.length > 0) {
          checked[docId] = cleanItems;
        }
      }
    }

    const totals: Record<string, number> = {};
    if (parsed.totals && typeof parsed.totals === 'object') {
      for (const [docId, count] of Object.entries(parsed.totals)) {
        if (typeof count === 'number' && Number.isFinite(count) && count > 0) {
          totals[docId] = Math.floor(count);
        }
      }
    }

    let completedIds: string[];
    if (Array.isArray(parsed.completedIds)) {
      completedIds = normalizeStringArray(parsed.completedIds).filter((id) =>
        VALID_DOC_IDS.has(id),
      );
    } else {
      completedIds = DOC_CATALOG.filter((doc) => {
        const total = totals[doc.id] ?? DEFAULT_DOC_TOTALS[doc.id] ?? 0;
        const count = checked[doc.id]?.length ?? 0;
        return total > 0 && count >= total;
      }).map((doc) => doc.id);
    }

    return {
      checked,
      completedIds,
      totals,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

function writeProgress(state: LearningProgressState): LearningProgressState {
  if (typeof window === 'undefined') return state;

  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = state;
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly.
  }

  return state;
}

function getClientSnapshot(): LearningProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    cachedSnapshot = parseProgressRaw(raw);
    return cachedSnapshot;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function getServerSnapshot(): LearningProgressState {
  return EMPTY_PROGRESS;
}

function subscribeProgress(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleCustom = () => {
    listener();
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) {
      listener();
    }
  };

  window.addEventListener(PROGRESS_EVENT, handleCustom);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(PROGRESS_EVENT, handleCustom);
    window.removeEventListener('storage', handleStorage);
  };
}

/**
 * SSR-safe read of the persisted learning progress state.
 */
export function readProgress(): LearningProgressState {
  return getClientSnapshot();
}

/**
 * Look up a guide entry in DOC_CATALOG by ID.
 */
export function getDocById(docId: string): DocCatalogItem | undefined {
  return DOC_CATALOG.find((doc) => doc.id === docId);
}

/**
 * Return the next guide after `docId` in learning order, or null if last/unknown.
 */
export function getNextDoc(docId: string): DocCatalogItem | null {
  const index = DOC_CATALOG.findIndex((doc) => doc.id === docId);
  if (index < 0 || index >= DOC_CATALOG.length - 1) {
    return null;
  }
  return DOC_CATALOG[index + 1];
}

function countValidChecked(
  items: string[] | undefined,
  totalItems: number,
): number {
  if (!items || items.length === 0 || totalItems <= 0) return 0;

  let allNumeric = true;
  let validNumericCount = 0;

  for (const id of items) {
    const num = Number(id);
    if (Number.isInteger(num) && String(num) === id) {
      if (num >= 0 && num < totalItems) {
        validNumericCount += 1;
      }
    } else {
      allNumeric = false;
      break;
    }
  }

  return allNumeric ? validNumericCount : Math.min(items.length, totalItems);
}

/**
 * Determine whether a guide has been completed.
 */
export function isDocComplete(
  docId: string,
  totalItems?: number,
  state?: LearningProgressState,
): boolean {
  const current = state ?? readProgress();
  if (typeof totalItems === 'number') {
    if (totalItems <= 0) return false;
    return countValidChecked(current.checked[docId], totalItems) >= totalItems;
  }

  if (current.completedIds.includes(docId)) {
    return true;
  }

  const knownTotal = current.totals[docId] ?? DEFAULT_DOC_TOTALS[docId] ?? 0;
  if (knownTotal <= 0) return false;
  return countValidChecked(current.checked[docId], knownTotal) >= knownTotal;
}

/**
 * Return ordered IDs of completed guides in DOC_CATALOG.
 */
export function getCompletedIds(state?: LearningProgressState): string[] {
  const current = state ?? readProgress();
  return DOC_CATALOG.filter((doc) =>
    isDocComplete(doc.id, undefined, current),
  ).map((doc) => doc.id);
}

/**
 * Return the count of mastered guides (0..DOC_CATALOG.length).
 */
export function getCompletedCount(state?: LearningProgressState): number {
  return getCompletedIds(state).length;
}

/**
 * Return the first incomplete guide in learning order, or null if all are mastered.
 */
export function getNextIncompleteDoc(
  state?: LearningProgressState,
): DocCatalogItem | null {
  const current = state ?? readProgress();
  const completed = new Set(getCompletedIds(current));
  return DOC_CATALOG.find((doc) => !completed.has(doc.id)) ?? null;
}

/**
 * Register the actual checklist item count when an InteractiveChecklist mounts.
 */
export function registerDocItemTotal(
  docId: string,
  totalItems: number,
): LearningProgressState {
  const current = readProgress();
  if (totalItems <= 0) return current;

  const prevTotal = current.totals[docId];
  const checkedCount = countValidChecked(current.checked[docId], totalItems);
  const wasCompleted = current.completedIds.includes(docId);

  let nextCompletedIds = current.completedIds;
  if (checkedCount >= totalItems && !wasCompleted && VALID_DOC_IDS.has(docId)) {
    nextCompletedIds = [...current.completedIds, docId];
  } else if (checkedCount > 0 && checkedCount < totalItems && wasCompleted) {
    nextCompletedIds = current.completedIds.filter((id) => id !== docId);
  }

  if (prevTotal === totalItems && nextCompletedIds === current.completedIds) {
    return current;
  }

  return writeProgress({
    checked: current.checked,
    totals: {
      ...current.totals,
      [docId]: totalItems,
    },
    completedIds: nextCompletedIds,
  });
}

/**
 * Toggle a checklist item for a guide and sync completion state.
 */
export function toggleChecklistItem(
  docId: string,
  itemId: string,
  totalItems?: number,
): LearningProgressState {
  const current = readProgress();
  const existing = current.checked[docId] ?? [];
  const exists = existing.includes(itemId);
  const nextItems = exists
    ? existing.filter((id) => id !== itemId)
    : [...existing, itemId];

  const nextChecked = { ...current.checked };
  if (nextItems.length > 0) {
    nextChecked[docId] = nextItems;
  } else {
    delete nextChecked[docId];
  }

  const nextTotals =
    typeof totalItems === 'number' && totalItems > 0
      ? { ...current.totals, [docId]: Math.floor(totalItems) }
      : current.totals;

  const targetTotal =
    nextTotals[docId] ?? DEFAULT_DOC_TOTALS[docId] ?? 0;

  let nextCompletedIds = current.completedIds.filter((id) => id !== docId);
  if (
    targetTotal > 0 &&
    countValidChecked(nextItems, targetTotal) >= targetTotal &&
    VALID_DOC_IDS.has(docId)
  ) {
    nextCompletedIds = [...nextCompletedIds, docId];
  }

  return writeProgress({
    checked: nextChecked,
    completedIds: nextCompletedIds,
    totals: nextTotals,
  });
}

/**
 * Explicitly mark a guide complete or incomplete.
 */
export function setDocCompleted(
  docId: string,
  completed: boolean,
): LearningProgressState {
  const current = readProgress();
  if (!VALID_DOC_IDS.has(docId)) return current;

  const hasId = current.completedIds.includes(docId);
  const hasChecked = Boolean(current.checked[docId]?.length);
  if (completed === hasId && (completed || !hasChecked)) {
    return current;
  }

  const nextCompletedIds = completed
    ? hasId
      ? current.completedIds
      : [...current.completedIds, docId]
    : current.completedIds.filter((id) => id !== docId);

  let nextChecked = current.checked;
  if (!completed && hasChecked) {
    nextChecked = { ...current.checked };
    delete nextChecked[docId];
  }

  return writeProgress({
    ...current,
    checked: nextChecked,
    completedIds: nextCompletedIds,
  });
}

/**
 * Clear all persisted learning progress.
 */
export function resetProgress(): LearningProgressState {
  if (typeof window === 'undefined') return EMPTY_PROGRESS;

  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
    cachedRaw = null;
    cachedSnapshot = EMPTY_PROGRESS;
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
  } catch {
    // Ignore storage errors cleanly.
  }

  return EMPTY_PROGRESS;
}

/**
 * React hook subscribed to localStorage + custom window sync events.
 */
export function useLearningProgress() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getClientSnapshot,
    getServerSnapshot,
  );

  const completedIds = getCompletedIds(progress);
  const completedCount = completedIds.length;
  const totalDocs = DOC_CATALOG.length;
  const nextDoc = getNextIncompleteDoc(progress);

  const toggleItem = useCallback(
    (docId: string, itemId: string, totalItems?: number) => {
      toggleChecklistItem(docId, itemId, totalItems);
    },
    [],
  );

  const registerTotal = useCallback((docId: string, totalItems: number) => {
    registerDocItemTotal(docId, totalItems);
  }, []);

  const setCompleted = useCallback((docId: string, completed: boolean) => {
    setDocCompleted(docId, completed);
  }, []);

  const reset = useCallback(() => {
    resetProgress();
  }, []);

  const checkDocComplete = useCallback(
    (docId: string, totalItems?: number) =>
      isDocComplete(docId, totalItems, progress),
    [progress],
  );

  return {
    progress,
    checked: progress.checked,
    completedIds,
    completedCount,
    totalDocs,
    nextDoc,
    isDocComplete: checkDocComplete,
    toggleItem,
    registerTotal,
    setCompleted,
    reset,
  };
}
