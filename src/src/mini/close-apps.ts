import type { PresentedScanRuleResult } from '@/lib/models/cleanup/cleanup';

/** One application or standalone rule group in the pre-clean close checklist. */
export interface CloseAppItem {
  key: string;
  name: string;
  processes: string[];
  ruleIds: string[];
  ruleNames: string[];
  bytes: number;
}

interface CloseIdentity {
  ruleId: string;
  applicationId: string;
  applicationName: string | null;
}

/**
 * Groups selected rules that block cleanup into application rows. Shared
 * application identities keep one executable group in a single checkbox so a
 * user can keep an application running without hunting repeated rows.
 */
export function buildCloseAppItems(
  targets: PresentedScanRuleResult[],
  identities: CloseIdentity[] = []
): CloseAppItem[] {
  const identityByRule = new Map(identities.map(identity => [identity.ruleId, identity]));
  const items = new Map<string, CloseAppItem>();
  for (const rule of targets) {
    const identity = identityByRule.get(rule.ruleId);
    const key = identity?.applicationId ?? `rule:${rule.ruleId}`;
    let item = items.get(key);
    if (!item) {
      item = {
        key,
        name: identity?.applicationName?.trim() || rule.name,
        processes: [],
        ruleIds: [],
        ruleNames: [],
        bytes: 0,
      };
      items.set(key, item);
    }
    item.ruleIds.push(rule.ruleId);
    item.ruleNames.push(rule.name);
    item.bytes += rule.bytes || 0;
    for (const process of rule.runningProcesses) {
      if (process && !item.processes.includes(process)) item.processes.push(process);
    }
  }
  return [...items.values()];
}
