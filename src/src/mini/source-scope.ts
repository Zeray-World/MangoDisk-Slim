import type { CleanupSourceSelection, PresentedScanRuleResult } from '@/lib/models/cleanup/cleanup';

export type SourceLimits = Record<string, string[]>;

// Only ordinary filesystem rules use Core's root / first-child source mapping.
export function canLimitSources(id: string): boolean {
  return /^(app|browser|ai|system|dev|container|cc|custom)\./.test(id);
}

export function requestSources(ids: string[], limits: SourceLimits): CleanupSourceSelection[] {
  const scopes: CleanupSourceSelection[] = [];
  for (const ruleId of ids) {
    const paths = limits[ruleId];
    if (paths === undefined) continue;
    // An empty include must never become an unrestricted cleanup.
    if (!paths.length || !canLimitSources(ruleId)) throw new Error('请重新选择清理位置。');
    scopes.push({ ruleId, mode: 'include', paths: [...paths] });
  }
  if (scopes.length > 256 || scopes.reduce((count, scope) => count + scope.paths.length, 0) > 4096) {
    throw new Error('一次最多限定 256 条规则、4,096 个位置，请分批清理。');
  }
  return scopes;
}

export function scopedRule(rule: PresentedScanRuleResult, limits: SourceLimits): PresentedScanRuleResult {
  const paths = limits[rule.ruleId];
  if (paths === undefined) return rule;
  const chosen = new Set(paths);
  const sources = rule.sources.filter(source => chosen.has(source.path));
  return {
    ...rule,
    name: rule.name + '（限 ' + sources.length + ' 处）',
    bytes: sources.reduce((sum, item) => sum + item.bytes, 0),
    fileCount: sources.reduce((sum, item) => sum + item.fileCount, 0),
  };
}
