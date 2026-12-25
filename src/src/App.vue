<script setup lang="ts">
import { invoke } from '@tauri-apps/api/core';
import { computed, onMounted, onUnmounted, ref } from 'vue';

import type {
  CleanupExecutionProgress,
  CleanupImpact,
  PresentedCleanupResult,
  PresentedCleanupScanResult,
  PresentedScanRuleResult,
} from '@/lib/models/cleanup/cleanup';
import { STANDARD_CLEANUP_SCAN_SCOPE, type CleanupScanScope } from '@/lib/models/cleanup/cleanup';
import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { VolumeInfo } from '@/lib/models/storage/volume';
import { CleanupService } from '@/lib/services/cleanup/cleanup-service';
import type { ApplicationCloseBatchResult } from '@/lib/models/applications/application-close';
import { cleanupResult, snapshot } from '@/lib/utils/cleanup/cleanup-rule-text';
import { needsRiskConfirm } from '@/mini/cleanup-impact';
import { buildCloseAppItems, type CloseAppItem } from '@/mini/close-apps';
import CleanStage from '@/mini/clean-stage.vue';
import CustomStage from '@/mini/custom-stage.vue';
import type { FeatureEntry } from '@/mini/features';
import MdAnalysis from '@/mini/md-analysis.vue';
import MdDuplicates from '@/mini/md-duplicates.vue';
import MdLargeFiles from '@/mini/md-large-files.vue';
import MdPrivacy from '@/mini/md-privacy.vue';
import MdUninstall from '@/mini/md-uninstall.vue';
import {
  DEFAULT_ICON_SRC,
  iconSrcFor,
  loadCustomCleanup,
  readIcon,
  saveCustomCleanup,
  ruleIdOf,
  toScanRule,
  type BuiltinRuleEntry,
  type CustomCleanupDocument,
  type CustomRuleRecord,
} from '@/mini/custom-rules';
import MdCloseApps from '@/mini/md-close-apps.vue';
import MdRiskConfirm from '@/mini/md-risk-confirm.vue';
import MdStarReminder from '@/mini/md-star-reminder.vue';
import { formatBytes, resolveCleanupMessage } from '@/mini/presentation';
import ResultStage from '@/mini/result-stage.vue';
import ScanStage from '@/mini/scan-stage.vue';
import {
  closeWindow,
  dismissStarReminder,
  isElevated,
  openStarReminderProject,
  readStarReminderIcon,
  registerStarReminderLaunch,
  requestElevation,
  setLayout,
} from '@/mini/shell';
import {
  applyStarReminderAction,
  shouldShowStarReminder,
  type StarReminderChoice,
  type StarReminderState,
} from '@/mini/star-reminder';
import TitleBar from '@/mini/title-bar.vue';

type Phase = 'idle' | 'custom' | 'scanning' | 'result' | 'cleaning' | 'done' | FeatureEntry;

const phase = ref<Phase>('idle');
const featureBusy = ref(false);

function isFeaturePhase(value: Phase): value is FeatureEntry {
  return (
    value === 'large-files' ||
    value === 'duplicates' ||
    value === 'analysis' ||
    value === 'privacy' ||
    value === 'uninstall'
  );
}

async function openFeature(feature: FeatureEntry): Promise<void> {
  if (busy()) return;
  error.value = '';
  featureBusy.value = false;
  phase.value = feature;
  await setLayout('expanded');
}

async function closeFeature(): Promise<void> {
  if (featureBusy.value) return;
  phase.value = 'idle';
  featureBusy.value = false;
  await setLayout('compact');
}
const scan = ref<PresentedCleanupScanResult | null>(null);
const progress = ref<TraversalProgress | null>(null);
const execProgress = ref<CleanupExecutionProgress | null>(null);
// Captured when cleaning starts so the bar can follow volume instead of rule count.
const expectedCleanBytes = ref(0);
const cleanRuleNames = ref<Record<string, string>>({});
const result = ref<PresentedCleanupResult | null>(null);
const selected = ref(new Set<string>());
const error = ref('');
const elevated = ref(false);
const elevating = ref(false);
const diskLabel = ref('');
const canceling = ref(false);
const stopped = ref(false);
// A user-initiated cancel surfaces as a generic command failure from Core
// ("scan cancelled"), so the shell remembers the intent instead of guessing
// from the error code.
const scanCancelRequested = ref(false);
const cleanCancelRequested = ref(false);
// Custom rules are stored natively; the shell only keeps the resolved view for
// the current scan so the cleanup request can reuse the exact same snapshot.
const customRules = ref<CustomRuleRecord[]>([]);
const customFileIcons = ref<Map<string, string>>(new Map());
const disabledBuiltinIds = ref<string[]>([]);
// The last scan is the only source of truth for which built-in rules exist on
// this machine, so the editor lists them from there.
const builtinCatalog = ref<BuiltinRuleEntry[]>([]);
const builtinCatalogSignature = ref('');
const customScanRules = ref<ReturnType<typeof toScanRule>[]>([]);
const customScanId = ref<number | null>(null);
const starReminder = ref<StarReminderState | null>(null);
const showStarReminder = ref(false);
const starReminderIcon = ref<string | null>(null);
// Pre-clean application close checklist: rules stay pending until the user
// decides which running applications they are willing to close.
const closeItems = ref<CloseAppItem[] | null>(null);
const pendingCleanRuleIds = ref<string[]>([]);
const closeBusy = ref(false);
// Risk summary shown before anything with a non-trivial consequence runs.
const riskItems = ref<PresentedScanRuleResult[] | null>(null);
const pendingRiskRuleIds = ref<string[]>([]);
const cleanRuleMeta = ref<Record<string, { impact: CleanupImpact; tier: number; requiresAppClose: boolean }>>({});

const customIcons = computed<Record<string, string>>(() => {
  const icons: Record<string, string> = {};
  for (const rule of customRules.value) {
    icons[ruleIdOf(rule)] = rule.icon.kind === 'default' ? DEFAULT_ICON_SRC : iconSrcFor(rule, customFileIcons.value);
  }
  return icons;
});

const adminRequiredRuleIds = computed(() =>
  customRules.value.filter(rule => rule.requiresAdmin).map(rule => ruleIdOf(rule))
);
const adminRequiredSet = computed(() => new Set(adminRequiredRuleIds.value));

/** Disabled custom rules and disabled built-in rules never reach the list. */
const disabledRuleIds = computed(() => {
  const ids = new Set(disabledBuiltinIds.value);
  for (const rule of customRules.value) {
    if (!rule.enabled) ids.add(ruleIdOf(rule));
  }
  return ids;
});

const activeCustomRules = computed(() => customRules.value.filter(rule => rule.enabled));

const busy = (): boolean =>
  phase.value === 'scanning' ||
  phase.value === 'cleaning' ||
  closeBusy.value ||
  closeItems.value !== null ||
  riskItems.value !== null;

/** Command errors carry a stable `code`; only transport failures stay raw. */
function describeError(failure: unknown): string {
  const error = failure as { code?: string; details?: Record<string, string>; message?: string };
  if (error?.details?.reason === 'scanExclusionsChanged') {
    return '清理规则刚刚更新过，请重新扫描。';
  }
  switch (error?.code) {
    case 'operationCancelled':
      return '已取消。';
    case 'permissionDenied':
      return '权限不足，部分位置需要管理员权限。可点击右上角盾牌提权。';
    case 'operationBusy':
      return '还有一个操作正在进行，请稍候。';
    case 'operationFailed':
      return '操作失败：部分文件可能正在被其他程序占用。';
    default:
      return error?.message ?? (typeof failure === 'string' ? failure : '操作失败，请重试。');
  }
}

function isCancellation(failure: unknown): boolean {
  const error = failure as { code?: string; message?: string };
  return error?.code === 'operationCancelled' || /cancel/i.test(error?.message ?? '');
}

async function loadDisk(): Promise<void> {
  try {
    const disk = await invoke<VolumeInfo>('get_system_disk');
    diskLabel.value = `${disk.name || '系统盘'} · 剩余 ${formatBytes(disk.availableBytes)} / 共 ${formatBytes(disk.totalBytes)}`;
  } catch {
    diskLabel.value = '';
  }
}

async function resolveCustomFileIcons(rules: CustomRuleRecord[]): Promise<Map<string, string>> {
  const icons = new Map<string, string>();
  const pending = rules.filter(rule => rule.icon.kind === 'file' && rule.icon.value);
  const resolved = await Promise.all(
    pending.map(async rule => ({ id: rule.id, dataUrl: await readIcon(rule.icon.value ?? '') }))
  );
  for (const { id, dataUrl } of resolved) {
    if (dataUrl) icons.set(id, dataUrl);
  }
  return icons;
}

async function loadCustomRules(): Promise<void> {
  const document = await loadCustomCleanup();
  customRules.value = document.rules;
  disabledBuiltinIds.value = document.disabledBuiltinIds;
  if (document.builtinCatalog.length) {
    builtinCatalog.value = document.builtinCatalog;
    builtinCatalogSignature.value = JSON.stringify(document.builtinCatalog);
  }
  customFileIcons.value = await resolveCustomFileIcons(document.rules);
}

/** Remembers the catalog so the editor can list built-ins without a scan. */
async function persistBuiltinCatalog(): Promise<void> {
  try {
    await saveCustomCleanup({
      schemaVersion: 2,
      rules: customRules.value,
      disabledBuiltinIds: disabledBuiltinIds.value,
      builtinCatalog: builtinCatalog.value,
    });
  } catch {
    // A failed catalog write must never break the scan result.
  }
}

async function openCustomEditor(): Promise<void> {
  if (busy()) return;
  error.value = '';
  phase.value = 'custom';
  await setLayout('editor');
}

async function closeCustomEditor(): Promise<void> {
  // Reload from disk so a cancelled edit cannot leak into the next scan.
  await loadCustomRules();
  error.value = '';
  phase.value = 'idle';
  await setLayout('compact');
}

async function onCustomSaved(document: CustomCleanupDocument, icons: Map<string, string>): Promise<void> {
  customRules.value = document.rules;
  disabledBuiltinIds.value = document.disabledBuiltinIds;
  customFileIcons.value = icons;
  error.value = '';
  phase.value = 'idle';
  await setLayout('compact');
}

async function loadElevationState(): Promise<void> {
  try {
    elevated.value = await isElevated();
  } catch {
    elevated.value = false;
  }
}

async function startScan(): Promise<void> {
  if (busy()) return;
  error.value = '';
  scanCancelRequested.value = false;
  phase.value = 'scanning';
  progress.value = null;
  try {
    // Saved custom rules join the standard scan so the user reviews everything
    // in one list; the exact snapshot is kept for the cleanup request.
    const scanRules = activeCustomRules.value.map(toScanRule);
    const scope: CleanupScanScope = scanRules.length
      ? { mode: 'custom', includeStandardRules: true, rules: scanRules }
      : STANDARD_CLEANUP_SCAN_SCOPE;
    const raw = await CleanupService.scanWithProgress(scope, next => {
      progress.value = next;
    });
    customScanRules.value = scanRules;
    customScanId.value = raw.customScanId ?? null;
    const customNames: Record<string, string> = {};
    for (const rule of activeCustomRules.value) {
      customNames[ruleIdOf(rule)] = rule.name.trim();
    }
    const presented = snapshot(raw, resolveCleanupMessage, customNames);
    const nextCatalog = presented.rules
      .filter(rule => !rule.ruleId.startsWith('custom.'))
      .map(rule => ({ id: rule.ruleId, name: rule.name, group: rule.categoryLabel }));
    const nextSignature = JSON.stringify(nextCatalog);
    builtinCatalog.value = nextCatalog;
    if (nextSignature !== builtinCatalogSignature.value) {
      builtinCatalogSignature.value = nextSignature;
      void persistBuiltinCatalog();
    }
    const visible = {
      ...presented,
      rules: presented.rules.filter(rule => !disabledRuleIds.value.has(rule.ruleId)),
    };
    scan.value = visible;
    // Rules that need their application closed stay unchecked by default:
    // selecting them opens the close-application checklist before cleaning.
    selected.value = new Set(
      visible.rules
        .filter(
          rule =>
            rule.available &&
            rule.selectable &&
            rule.bytes > 0 &&
            rule.defaultSelected &&
            !rule.requiresAppClose &&
            rule.status !== 'requiresClose' &&
            (elevated.value || !adminRequiredSet.value.has(rule.ruleId))
        )
        .map(rule => rule.ruleId)
    );
    phase.value = 'result';
    await setLayout('expanded');
  } catch (failure) {
    // Cancelling is an expected outcome, not an error.
    if (scanCancelRequested.value || isCancellation(failure)) {
      scanCancelRequested.value = false;
      phase.value = 'idle';
      await setLayout('compact');
      return;
    }
    error.value = describeError(failure);
    phase.value = 'idle';
    await setLayout('compact');
  }
}

async function cancelScan(): Promise<void> {
  if (phase.value !== 'scanning' || canceling.value) return;
  canceling.value = true;
  scanCancelRequested.value = true;
  try {
    await CleanupService.cancelScan();
  } catch (failure) {
    scanCancelRequested.value = false;
    error.value = describeError(failure);
  } finally {
    canceling.value = false;
  }
}

function toggleRule(ruleId: string): void {
  const next = new Set(selected.value);
  if (next.has(ruleId)) next.delete(ruleId);
  else next.add(ruleId);
  selected.value = next;
}

function selectMany(ruleIds: string[], value: boolean, replace = false): void {
  const next = replace ? new Set<string>() : new Set(selected.value);
  for (const ruleId of ruleIds) {
    if (value) next.add(ruleId);
    else next.delete(ruleId);
  }
  selected.value = next;
}

async function startClean(): Promise<void> {
  if (busy() || !selected.value.size) return;
  const cleanable = [...selected.value].filter(
    ruleId => elevated.value || !adminRequiredSet.value.has(ruleId)
  );
  if (!cleanable.length) return;
  error.value = '';
  const risky = (scan.value?.rules ?? []).filter(
    rule => cleanable.includes(rule.ruleId) && needsRiskConfirm(rule.impact)
  );
  if (risky.length) {
    pendingRiskRuleIds.value = cleanable;
    riskItems.value = risky;
    return;
  }
  await proceedClean(cleanable);
}

function confirmRisk(): void {
  const pending = pendingRiskRuleIds.value;
  riskItems.value = null;
  pendingRiskRuleIds.value = [];
  if (pending.length) void proceedClean(pending);
}

function cancelRisk(): void {
  riskItems.value = null;
  pendingRiskRuleIds.value = [];
  error.value = '已取消，未删除任何文件。';
}

async function proceedClean(cleanable: string[]): Promise<void> {
  if (!cleanable.length) return;
  error.value = '';
  const selectedRules = (scan.value?.rules ?? []).filter(rule => cleanable.includes(rule.ruleId));
  // Rules that declare a close requirement are refused by Core while their
  // applications are running. Project artifact rules are excluded: their
  // optional close requirement targets Codex writers, not a cache owner.
  const closeTargets = selectedRules.filter(
    rule => rule.requiresAppClose && rule.runningProcesses.length > 0 && !rule.ruleId.startsWith('project.')
  );
  if (closeTargets.length) {
    pendingCleanRuleIds.value = cleanable;
    closeItems.value = buildCloseAppItems(
      closeTargets,
      scan.value?.applicationCloseIdentities ?? []
    );
    return;
  }
  await executeClean(cleanable);
}

async function executeClean(cleanable: string[]): Promise<void> {
  if (!cleanable.length) return;
  error.value = '';
  cleanCancelRequested.value = false;
  stopped.value = false;
  const selectedRules = (scan.value?.rules ?? []).filter(rule => cleanable.includes(rule.ruleId));
  expectedCleanBytes.value = selectedRules.reduce((sum, rule) => sum + (rule.bytes || 0), 0);
  cleanRuleNames.value = Object.fromEntries(selectedRules.map(rule => [rule.ruleId, rule.name]));
  cleanRuleMeta.value = Object.fromEntries(
    selectedRules.map(rule => [
      rule.ruleId,
      { impact: rule.impact, tier: rule.tier, requiresAppClose: rule.requiresAppClose },
    ])
  );
  phase.value = 'cleaning';
  execProgress.value = null;
  try {
    const cleanScope: CleanupScanScope = customScanRules.value.length
      ? {
          mode: 'custom',
          includeStandardRules: true,
          rules: customScanRules.value,
          scanId: customScanId.value ?? undefined,
        }
      : STANDARD_CLEANUP_SCAN_SCOPE;
    const raw = await CleanupService.executeWithProgress(
      cleanable,
      [],
      false,
      cleanScope,
      crypto.randomUUID(),
      next => {
        execProgress.value = next;
      }
    );
    result.value = cleanupResult(raw, resolveCleanupMessage);
    stopped.value = raw.actions.some(action => action.reasonCode === 'cancelled');
    phase.value = 'done';
    // The report stays on screen: closing is the user's call, so a slow run that
    // ends quietly is not mistaken for a crash.
  } catch (failure) {
    if (cleanCancelRequested.value || isCancellation(failure)) {
      cleanCancelRequested.value = false;
      result.value = null;
      stopped.value = true;
      phase.value = 'done';
      return;
    }
    error.value = describeError(failure);
    phase.value = 'result';
  }
}

function cancelCloseApps(): void {
  if (closeBusy.value) return;
  closeItems.value = null;
  pendingCleanRuleIds.value = [];
}

async function confirmCloseApps(ruleIdsToClose: string[]): Promise<void> {
  const items = closeItems.value;
  const pending = pendingCleanRuleIds.value;
  if (!items || closeBusy.value) return;
  const closeableRuleIds = new Set(items.flatMap(item => item.ruleIds));
  const requested = new Set(ruleIdsToClose);
  const skipped = new Set([...closeableRuleIds].filter(ruleId => !requested.has(ruleId)));
  const remaining = pending.filter(ruleId => !skipped.has(ruleId));
  error.value = '';
  closeBusy.value = true;
  try {
    if (requested.size) {
      try {
        // Ask checked applications to exit first, then fall back to a verified
        // force close for helpers that stayed behind.
        let closed: ApplicationCloseBatchResult = await CleanupService.closeApplications(
          [...requested],
          'graceful'
        );
        if (closed.remainingProcessCount > 0) {
          closed = await CleanupService.closeApplications([...requested], 'force');
        }
      } catch {
        // Closing is best effort. Execution still re-checks live processes and
        // reports any rule whose application could not be stopped truthfully.
      }
    }
  } finally {
    closeBusy.value = false;
    closeItems.value = null;
    pendingCleanRuleIds.value = [];
  }
  if (!remaining.length) {
    error.value = '已保留所选应用，相关清理项本次跳过。';
    return;
  }
  await executeClean(remaining);
}

async function cancelClean(): Promise<void> {
  if (phase.value !== 'cleaning' || canceling.value) return;
  canceling.value = true;
  cleanCancelRequested.value = true;
  try {
    await CleanupService.cancelExecution();
  } catch (failure) {
    cleanCancelRequested.value = false;
    error.value = describeError(failure);
  } finally {
    canceling.value = false;
  }
}

async function elevate(): Promise<void> {
  // A double click would otherwise start two restarts; the second one is
  // rejected by the native guard and surfaces as a confusing "operation busy".
  if (elevated.value || elevating.value || busy()) return;
  error.value = '';
  elevating.value = true;
  try {
    const launched = await requestElevation();
    // The process exits when the handoff succeeds, so a resolved `false` means
    // the UAC prompt was dismissed. Say so instead of leaving the click silent.
    if (!launched) {
      error.value = '未获得管理员权限（已取消授权），仍可清理普通缓存。';
    }
  } catch (failure) {
    error.value = describeError(failure);
  } finally {
    elevating.value = false;
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (riskItems.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelRisk();
    }
    return;
  }
  if (closeItems.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelCloseApps();
    }
    return;
  }
  if (showStarReminder.value) return;
  if (event.key === 'Enter' && phase.value === 'idle') {
    event.preventDefault();
    void startScan();
  }
  if (event.key === 'Escape') {
    if (phase.value === 'custom') void closeCustomEditor();
    else if (phase.value === 'scanning') void cancelScan();
    else if (phase.value === 'cleaning') void cancelClean();
    else if (isFeaturePhase(phase.value)) void closeFeature();
    else if (phase.value === 'idle' || phase.value === 'done') closeWindow();
  }
}

async function loadStarReminderIcon(): Promise<void> {
  try {
    starReminderIcon.value = await readStarReminderIcon();
  } catch (failure) {
    console.warn('star reminder icon could not be loaded', failure);
  }
}

async function openStarReminderLink(): Promise<void> {
  try {
    await openStarReminderProject();
  } catch (failure) {
    console.warn('star reminder project link could not be opened', failure);
  }
}

async function initializeStarReminder(): Promise<void> {
  try {
    const reminder = await registerStarReminderLaunch();
    starReminder.value = reminder;
    showStarReminder.value = shouldShowStarReminder(reminder);
    if (showStarReminder.value) void loadStarReminderIcon();
  } catch (failure) {
    // Persistence or IPC failures must never prevent the app from starting.
    console.warn('star reminder launch registration failed', failure);
  }
}

async function persistStarReminderAction(action: 'later' | 'starred'): Promise<void> {
  try {
    starReminder.value = await dismissStarReminder(action);
  } catch (failure) {
    console.warn('star reminder choice was not persisted', failure);
  }
}

async function onStarReminderChoice(action: StarReminderChoice): Promise<void> {
  if (!starReminder.value) return;
  const current = starReminder.value;
  showStarReminder.value = false;
  starReminder.value = applyStarReminderAction(current, action);
  if (action === 'open') {
    await Promise.all([
      openStarReminderLink(),
      persistStarReminderAction('starred'),
    ]);
    return;
  }
  await persistStarReminderAction(action);
}

onMounted(() => {
  void initializeStarReminder();
  void loadElevationState();
  void loadDisk();
  void loadCustomRules();
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="app">
    <TitleBar
      :elevated="elevated"
      :busy="busy() || phase === 'custom' || featureBusy"
      :elevating="elevating"
      :compact="phase !== 'result' && !isFeaturePhase(phase)"
      @elevate="elevate"
    />

    <CustomStage
      v-if="phase === 'custom'"
      :rules="customRules"
      :disabled-builtin-ids="disabledBuiltinIds"
      :catalog="builtinCatalog"
      :file-icons="customFileIcons"
      :busy="busy()"
      @close="closeCustomEditor"
      @saved="onCustomSaved"
    />

    <ScanStage
      v-else-if="phase === 'idle' || phase === 'scanning'"
      :scanning="phase === 'scanning'"
      :canceling="canceling"
      :progress="progress"
      :error="error"
      :disk-label="diskLabel"
      :custom-count="customRules.length"
      @scan="startScan"
      @cancel="cancelScan"
      @custom="openCustomEditor"
      @feature="openFeature"
    />

    <MdLargeFiles
      v-else-if="phase === 'large-files'"
      @back="closeFeature"
      @busy="featureBusy = $event"
    />

    <MdDuplicates
      v-else-if="phase === 'duplicates'"
      @back="closeFeature"
      @busy="featureBusy = $event"
    />

    <MdAnalysis
      v-else-if="phase === 'analysis'"
      @back="closeFeature"
      @busy="featureBusy = $event"
    />

    <MdPrivacy
      v-else-if="phase === 'privacy'"
      @back="closeFeature"
      @busy="featureBusy = $event"
    />

    <MdUninstall
      v-else-if="phase === 'uninstall'"
      @back="closeFeature"
      @busy="featureBusy = $event"
    />

    <ResultStage
      v-else-if="phase === 'result' && scan"
      :scan="scan"
      :selected="selected"
      :busy="busy()"
      :icons="customIcons"
      :admin-required="adminRequiredRuleIds"
      :elevated="elevated"
      @toggle="toggleRule"
      @select-many="selectMany"
      @clean="startClean"
      @rescan="startScan"
    />

    <CleanStage
      v-else-if="phase === 'cleaning' || phase === 'done'"
      :phase="phase"
      :stopped="stopped"
      :canceling="canceling"
      :progress="execProgress"
      :result="result"
      :expected-bytes="expectedCleanBytes"
      :rule-names="cleanRuleNames"
      :rule-impacts="cleanRuleMeta"
      @cancel="cancelClean"
      @close="closeWindow"
    />

    <p v-if="error && phase === 'result'" class="toast">{{ error }}</p>

    <MdRiskConfirm
      v-if="riskItems"
      :rules="riskItems"
      :busy="closeBusy"
      @confirm="confirmRisk"
      @cancel="cancelRisk"
    />

    <MdCloseApps
      v-if="closeItems"
      :items="closeItems"
      :busy="closeBusy"
      @confirm="confirmCloseApps"
      @cancel="cancelCloseApps"
    />

    <MdStarReminder
      v-if="showStarReminder && starReminder"
      :launch-count="starReminder.launchCount"
      :icon-src="starReminderIcon"
      @choose="onStarReminderChoice"
      @open-project="openStarReminderLink"
    />
  </div>
</template>

<style scoped>
.app {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(circle at 50% -10%, rgb(248 135 31 / 7%), transparent 55%),
    var(--bg);
  border: 1px solid var(--border);
}

.toast {
  position: absolute;
  right: 12px;
  bottom: 58px;
  left: 12px;
  margin: 0;
  padding: 7px 10px;
  border-radius: 7px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow);
  color: var(--danger);
  font-size: 11.5px;
  text-align: center;
}
</style>
