<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { CleanupExecutionProgress, CleanupImpact, PresentedCleanupResult } from '@/lib/models/cleanup/cleanup';
import type { PresentedCleanupActionResult } from '@/lib/models/cleanup/cleanup-action';
import { formatBytes, formatCount } from '@/mini/presentation';

const props = defineProps<{
  phase: 'cleaning' | 'done';
  stopped: boolean;
  canceling: boolean;
  progress: CleanupExecutionProgress | null;
  result: PresentedCleanupResult | null;
  /** Total bytes of the selected rules, so progress can follow volume not rule count. */
  expectedBytes: number;
  /** Rule id -> display name, used to explain a slow step by name. */
  ruleNames: Record<string, string>;
  /** Rule id -> impact facts captured when cleaning started. */
  ruleImpacts: Record<string, { impact: CleanupImpact; tier: number; requiresAppClose: boolean }>;
}>();

/** Result page groups by actual consequence instead of a generic "cleaned". */
const IMPACT_RESULT_ORDER: Array<{ impact: CleanupImpact; label: string }> = [
  { impact: 'unnoticeable', label: '无感清理' },
  { impact: 'rebuild', label: '需要重建' },
  { impact: 'redownload', label: '需要重新下载' },
  { impact: 'offline', label: '可能影响离线使用' },
  { impact: 'permanent', label: '永久删除' },
];

const impactSummary = computed(() => {
  const entries = Object.values(props.ruleImpacts);
  const rows = IMPACT_RESULT_ORDER.map(item => ({
    ...item,
    count: entries.filter(entry => entry.impact === item.impact).length,
  })).filter(row => row.count > 0);
  const closedApps = entries.filter(entry => entry.requiresAppClose).length;
  return { rows, closedApps };
});

/**
 * Steps that run as one native call and cannot report progress or be
 * interrupted. Their size is known, so naming them beats a frozen bar.
 */
const OPAQUE_STEPS: Record<string, string> = {
  'special.windows-recycle-bin':
    '正在清空回收站，由系统一次性完成，中途无法停止，通常需要 1~3 分钟',
  'special.windows-delivery-optimization': '正在清理 Windows 更新分发缓存，这步比较慢',
  'special.windows-system-logs': '正在清理 Windows 系统日志，这步比较慢',
};

/** A bar that has not moved for this long is no longer honest as a percentage. */
const STALL_AFTER_MS = 2500;

/**
 * Why part of a rule could not be removed. The slim UI has no i18n bundle for
 * `cleanupRules.actionReasons`, so the mapping lives here.
 */
const FAILURE_REASONS: Record<string, string> = {
  runningProcesses: '相关程序正在运行，文件被占用',
  itemsSkipped: '部分文件被占用或无权访问，已跳过',
  nameExclusionsUnsupported: '该规则不支持排除项',
  requiredToolUnavailable: '缺少该清理项需要的工具',
  preflightFailed: '清理前的检查未通过',
  executionFailed: '执行失败',
  verificationFailed: '清理后校验未通过',
  cleanerUnavailable: '该清理项在当前系统上不可用',
  cancelled: '清理被取消',
};

const emit = defineEmits<{ cancel: []; close: [] }>();

/** A steady result page, so the user reads it instead of seeing a window vanish. */
const showFailures = ref(false);

// A stopped run never produces a result, so the last progress snapshot is the
// only honest source for what was actually removed.
const released = computed(() => props.result?.releasedBytes ?? props.progress?.releasedBytes ?? 0);
const affected = computed(
  () => props.result?.affectedItemCount ?? props.progress?.affectedItemCount ?? 0
);
const failed = computed(() => {
  const actions = props.result?.actions ?? [];
  if (!actions.length) return props.result?.failedItemCount ?? 0;
  // Cancelled rules are reported as blocked actions with one failed item each;
  // they are not real failures and must not inflate the skipped counter.
  return actions.reduce(
    (total, action) => total + (action.reasonCode === 'cancelled' ? 0 : action.failedItemCount),
    0
  );
});

/** Per-rule breakdown of what was skipped, largest first. */
const failedActions = computed(() =>
  (props.result?.actions ?? [])
    .filter(action => action.failedItemCount > 0 && action.reasonCode !== 'cancelled')
    .slice()
    .sort((a, b) => b.failedItemCount - a.failedItemCount)
);

function failureReason(action: PresentedCleanupActionResult): string {
  const reason = action.reasonCode ? FAILURE_REASONS[action.reasonCode] : undefined;
  const processes = action.runningProcesses.filter(Boolean);
  if (processes.length) {
    const listed = reason ?? '部分文件被占用';
    return `${listed}（${processes.join('、')}）`;
  }
  if (action.reasonCode === 'itemsSkipped' && action.releasedBytes > 0) {
    return '其余文件已清理；部分文件被占用或无权访问，已跳过';
  }
  return reason ?? '部分文件未能删除，已跳过';
}

const percent = computed(() => {
  if (props.phase === 'done') return 100;
  const progress = props.progress;
  if (!progress) return 6;
  const ruleRatio = progress.totalRuleCount
    ? (progress.completedRuleCount / progress.totalRuleCount) * 100
    : 0;
  if (props.expectedBytes > 0) {
    // Blend volume and completed rules: a single huge rule cannot pin the bar
    // at 99%, and skipped files cannot freeze it near zero.
    const byteRatio = (progress.releasedBytes / props.expectedBytes) * 100;
    return Math.min(99, Math.max(2, Math.round(byteRatio * 0.7 + ruleRatio * 0.3)));
  }
  return Math.min(99, Math.max(2, Math.round(ruleRatio)));
});

const currentRuleId = computed(() => props.progress?.currentRuleId ?? '');
const currentRuleName = computed(() => props.ruleNames[currentRuleId.value] ?? '');

const lastChangeAt = ref(Date.now());
const now = ref(Date.now());
let ticker = 0;
onMounted(() => {
  ticker = window.setInterval(() => {
    now.value = Date.now();
  }, 500);
});
onUnmounted(() => window.clearInterval(ticker));

// Any visible movement means the run is alive again and the real bar returns.
watch(
  () => [
    released.value,
    affected.value,
    props.progress?.completedRuleCount ?? 0,
    currentRuleId.value,
    props.progress?.currentItemPath ?? '',
  ],
  () => {
    lastChangeAt.value = Date.now();
  }
);

const stalled = computed(
  () => props.phase === 'cleaning' && now.value - lastChangeAt.value > STALL_AFTER_MS
);

const stageText = computed(() => {
  const stage = props.progress?.stage;
  if (stage === 'validating') return '正在校验清理项…';
  if (stage === 'finalizing') return '正在收尾…';
  return '正在删除文件…';
});
const currentPath = computed(() => props.progress?.currentItemPath ?? '');

/** Explains a frozen-looking step instead of leaving the user guessing. */
const stalledText = computed(() => {
  if (props.progress?.stage === 'validating') {
    return '正在统计要清理的文件，文件多时需要一些时间…';
  }
  const opaque = OPAQUE_STEPS[currentRuleId.value];
  if (opaque) return opaque;
  if (currentRuleName.value) return `正在清理「${currentRuleName.value}」，这一步文件较多，请稍候…`;
  return '正在处理大量文件，这步需要一些时间，请稍候…';
});

const headline = computed(() => {
  if (props.phase === 'cleaning') return '正在清理';
  if (props.stopped) return '已停止清理';
  return released.value === 0 ? '未释放空间' : '清理完成';
});

const detail = computed(() => {
  if (props.phase === 'cleaning') return `已处理 ${formatCount(affected.value)} 个文件`;
  if (props.stopped) return `已删除 ${formatCount(affected.value)} 个文件`;
  return `删除 ${formatCount(affected.value)} 个文件`;
});

const footnote = computed(() => {
  if (props.phase === 'cleaning') {
    // A frozen number is more confusing than the step name, so explain the step.
    if (stalled.value) return stalledText.value;
    return currentPath.value || stageText.value;
  }
  if (props.stopped) return '已删除的内容不会恢复，其余项未处理';
  if (released.value === 0) {
    // Everything scanned is either locked by a running program or already gone;
    // saying so is more useful than a generic "rest completed".
    return failed.value
      ? '没有可释放的空间，全部选中项都被占用或已不存在'
      : '没有可清理的内容';
  }
  return failed.value ? '其余项已完成清理' : '';
});

/** Scan-preview bytes use logical file sizes; real free-space change can differ. */
const estimateNote =
  '数值按文件逻辑大小估算；实际释放可能因文件占用、权限、稀疏/压缩文件或硬链接而不同';
</script>

<template>
  <div class="stage">
    <div class="hero">
      <span class="label">{{ headline }}</span>
      <strong class="bytes">{{ formatBytes(released) }}</strong>
      <span class="meta">{{ detail }}</span>
    </div>

    <div
      class="bar"
      :class="{ 'is-stalled': stalled }"
      role="progressbar"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-busy="stalled"
    >
      <span class="bar-fill" :style="stalled ? undefined : { width: `${percent}%` }"></span>
    </div>

    <p v-if="footnote" class="path" :title="footnote">{{ footnote }}</p>

    <div v-if="phase === 'done'" class="compare">
      <span>已选预计 {{ formatBytes(expectedBytes) }}</span>
      <span>实际释放 {{ formatBytes(released) }}</span>
      <span v-if="failed > 0">跳过 {{ formatCount(failed) }} 项</span>
    </div>
    <div v-if="phase === 'done' && (impactSummary.rows.length || impactSummary.closedApps)" class="impact-summary">
      <span
        v-for="row in impactSummary.rows"
        :key="row.impact"
        class="impact-tag"
        :class="row.impact"
      >
        {{ row.label }} {{ formatCount(row.count) }} 项
      </span>
      <span v-if="impactSummary.closedApps" class="impact-tag close">
        需关闭应用 {{ formatCount(impactSummary.closedApps) }} 项
      </span>
    </div>
    <p v-if="phase === 'done'" class="estimate-note">{{ estimateNote }}</p>

    <div v-if="phase === 'done' && failed > 0" class="failures">
      <button class="failures-toggle" :aria-expanded="showFailures" @click="showFailures = !showFailures">
        （有失败项，{{ formatCount(failed) }} 项被占用或跳过）
        <span class="failures-action">{{ showFailures ? '收起' : '查看明细' }}</span>
      </button>

      <div v-if="showFailures" class="failures-panel">
        <div v-for="action in failedActions" :key="action.ruleId" class="failure">
          <div class="failure-head">
            <span class="failure-name" :title="action.name">{{ action.name }}</span>
            <span class="failure-count">{{ formatCount(action.failedItemCount) }} 项</span>
          </div>
          <p class="failure-reason">{{ failureReason(action) }}</p>
        </div>
        <p v-if="!failedActions.length" class="failure-reason">
          没有单条明细：这一项由系统整体处理，无法列出每个文件。
        </p>
        <p class="failures-tip">被占用的文件在占用它的程序退出后才能删除，重新扫描即可再试一次。</p>
      </div>
    </div>

    <button v-if="phase === 'cleaning'" class="cancel" :disabled="canceling" @click="emit('cancel')">
      {{ canceling ? '正在停止…' : '取消清理' }}
    </button>
    <button v-else class="cancel close" @click="emit('close')">关闭</button>
  </div>
</template>

<style scoped>
.stage {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 24px 40px;
  min-width: 0;
}

.hero {
  display: grid;
  justify-items: center;
  gap: 3px;
}

.label {
  color: var(--text-faint);
  font-size: 11.5px;
  letter-spacing: 0.02em;
}

.bytes {
  font-size: 34px;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
}

.meta {
  color: var(--text-soft);
  font-size: 12px;
}

.bar {
  width: 100%;
  max-width: 420px;
  height: 6px;
  overflow: hidden;
  border-radius: 99px;
  background: var(--accent-soft);
}

.bar-fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #f8871f, var(--accent));
  transition: width 0.25s ease;
}

/* A percentage would be a lie while a native call owns the work, so the bar
   sweeps instead of claiming a fixed position. */
.bar.is-stalled .bar-fill {
  width: 36%;
  transition: none;
  animation: bar-sweep 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes bar-sweep {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(280%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar.is-stalled .bar-fill {
    width: 100%;
    animation: none;
    opacity: 0.55;
  }
}

.path {
  width: 100%;
  max-width: 460px;
  margin: 0;
  overflow: hidden;
  color: var(--text-faint);
  font-size: 10.5px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.compare {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 16px;
  color: var(--text-soft);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.impact-summary {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
}

.impact-tag {
  padding: 1px 7px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text-soft);
  font-size: 10.5px;
}

.impact-tag.permanent {
  background: rgb(200 40 40 / 12%);
  border-color: transparent;
  color: #b42318;
  font-weight: 600;
}

.impact-tag.offline,
.impact-tag.redownload {
  background: var(--accent-soft);
  border-color: transparent;
  color: var(--accent-strong);
}

.estimate-note {
  width: 100%;
  max-width: 460px;
  margin: -6px 0 0;
  color: var(--text-faint);
  font-size: 10px;
  line-height: 1.5;
  text-align: center;
}

.failures {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 480px;
}

.failures-toggle {
  padding: 0;
  color: var(--text-soft);
  font-size: 11.5px;
  line-height: 1.5;
}

.failures-toggle:hover {
  color: var(--text);
}

.failures-action {
  margin-left: 4px;
  color: var(--accent-strong);
}

.failures-panel {
  width: 100%;
  max-height: 152px;
  overflow-y: auto;
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-muted);
  text-align: left;
}

.failure {
  padding: 5px 0;
  border-bottom: 1px dashed var(--border);
}

.failure:last-of-type {
  border-bottom: none;
}

.failure-head {
  display: flex;
  gap: 10px;
  justify-content: space-between;
  font-size: 11.5px;
}

.failure-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.failure-count {
  flex: 0 0 auto;
  color: var(--text-faint);
  font-variant-numeric: tabular-nums;
}

.failure-reason {
  margin: 2px 0 0;
  color: var(--text-faint);
  font-size: 10.5px;
  line-height: 1.5;
}

.failures-tip {
  margin: 6px 0 0;
  color: var(--text-faint);
  font-size: 10px;
  line-height: 1.5;
}

.cancel {
  padding: 5px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  color: var(--text-soft);
  font-size: 12px;
}

.cancel:hover:not(:disabled) {
  background: var(--surface);
  color: var(--text);
}

/* The run no longer closes itself, so leaving is an explicit action. */
.cancel.close {
  padding: 6px 22px;
  border-color: transparent;
  background: var(--accent);
  color: #fff;
}

.cancel.close:hover {
  background: var(--accent-strong);
  color: #fff;
}
</style>
