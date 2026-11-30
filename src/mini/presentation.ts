import { CLEANUP_CATEGORY_TEXT, CLEANUP_RULE_TEXT } from './rule-text';

/**
 * Resolves the subset of `cleanupRules.*` messages that the slim UI renders.
 * The full i18n runtime is intentionally absent, so this resolver mirrors only
 * the key layout produced by `cleanup-rule-text.ts`.
 */
export function resolveCleanupMessage(key: string): string | undefined {
  const entry = /^cleanupRules\.entries\.(.+)\.(name|description|impact)$/u.exec(key);
  if (entry) {
    const text = CLEANUP_RULE_TEXT[entry[1] ?? ''];
    const field = entry[2] as 'name' | 'description' | 'impact';
    return text?.[field];
  }
  const category = /^cleanupRules\.categories\.(.+)$/u.exec(key);
  if (category) {
    return CLEANUP_CATEGORY_TEXT[category[1] ?? ''];
  }
  return undefined;
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 100 || unit === 0 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${BYTE_UNITS[unit]}`;
}

export function formatCount(count: number): string {
  return count.toLocaleString('zh-CN');
}

/** Group order shown in the left rail; unknown groups fall back to the end. */
export const GROUP_ORDER = [
  'system',
  'userCache',
  'application',
  'browser',
  'development',
  'project',
  'ai',
  'container',
  'xcode',
  'applicationOptimization',
  'custom',
] as const;
