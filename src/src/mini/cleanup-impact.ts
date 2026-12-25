import type { CleanupImpact, CleanupTier } from '@/lib/models/cleanup/cleanup';

/** Impact labels shown next to each cleanup rule and on the result page. */
export const IMPACT_LABEL: Record<CleanupImpact, string> = {
  unnoticeable: '无感',
  rebuild: '需重建',
  redownload: '需要重新下载',
  offline: '可能影响离线使用',
  permanent: '永久删除',
};

/** Tier names used by the tier filter and documentation. */
export const TIER_LABEL: Record<CleanupTier, string> = {
  1: '无感清理',
  2: '常规清理',
  3: '深度清理',
};

/**
 * Consequences that must be summarized and confirmed before anything runs.
 * Rebuildable caches (tier 2) do not need an extra confirmation step.
 */
export const RISK_CONFIRM_IMPACTS: ReadonlySet<CleanupImpact> = new Set([
  'redownload',
  'offline',
  'permanent',
]);

export function impactLabel(impact: CleanupImpact): string {
  return IMPACT_LABEL[impact] ?? IMPACT_LABEL.rebuild;
}

export function needsRiskConfirm(impact: CleanupImpact): boolean {
  return RISK_CONFIRM_IMPACTS.has(impact);
}

export function tierOfImpact(impact: CleanupImpact): CleanupTier {
  if (impact === 'unnoticeable') return 1;
  if (impact === 'rebuild') return 2;
  return 3;
}

/**
 * True select-all ("全选本页") arms every selectable rule passed by the caller,
 * including redownload, offline and permanent impacts. Execution still passes
 * through the risk confirmation dialog before anything is deleted; users who
 * want a cautious subset can use "仅选无感项" (tier 1).
 */
export function eligibleForSelectAll<T extends { impact: CleanupImpact }>(rules: T[]): T[] {
  return [...rules];
}

/** Quick-select helpers for the two upper tiers ("仅选无感项" / "常规项"). */
export function rulesInTier<T extends { tier: CleanupTier }>(rules: T[], tier: CleanupTier): T[] {
  return rules.filter(rule => rule.tier === tier);
}

/** True when the selected rules must pass through the risk summary dialog. */
export function requiresRiskConfirmation<T extends { impact: CleanupImpact }>(rules: T[]): boolean {
  return rules.some(rule => needsRiskConfirm(rule.impact));
}
