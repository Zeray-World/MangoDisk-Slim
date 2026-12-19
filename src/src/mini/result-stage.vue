<script setup lang="ts">
import { computed, ref } from 'vue';

import type { PresentedCleanupScanResult, PresentedScanRuleResult } from '@/lib/models/cleanup/cleanup';
import { formatBytes, formatCount, GROUP_ORDER } from '@/mini/presentation';
import { CLEANUP_GROUP_TITLES } from '@/mini/rule-text';

const props = defineProps<{
  scan: PresentedCleanupScanResult;
  selected: Set<string>;
  busy: boolean;
  icons: Record<string, string>;
  adminRequired: string[];
  elevated: boolean;
}>();

const emit = defineEmits<{
  toggle: [ruleId: string];
  selectMany: [ruleIds: string[], selected: boolean];
  clean: [];
  rescan: [];
}>();

const activeGroup = ref<string>('all');
const expandedRuleId = ref<string | null>(null);

const visibleRules = computed(() =>
  props.scan.rules
    .filter(rule => rule.available && rule.bytes > 0 && rule.status !== 'excluded')
    .sort((left, right) => right.bytes - left.bytes)
);

/** Rules that can be ticked right now in this session. */
const selectableNowRules = computed(() =>
  visibleRules.value.filter(rule => rule.selectable && !lockedByAdmin(rule))
);
/** Selectable rules that still require elevation before they can be ticked. */
const adminLockedRules = computed(() =>
  visibleRules.value.filter(rule => rule.selectable && lockedByAdmin(rule))
);
/** Rules the scan could not fully measure or otherwise cannot be cleaned. */
const unavailableRules = computed(() => visibleRules.value.filter(rule => !rule.selectable));

const groups = computed(() => {
  const buckets = new Map<string, { rules: PresentedScanRuleResult[]; bytes: number }>();
  for (const rule of visibleRules.value) {
    const bucket = buckets.get(rule.group) ?? { rules: [], bytes: 0 };
    bucket.rules.push(rule);
    if (rule.selectable && !lockedByAdmin(rule)) {
      bucket.bytes += rule.bytes;
    }
    buckets.set(rule.group, bucket);
  }
  return [...buckets.entries()]
    .map(([id, bucket]) => ({
      id,
      label: CLEANUP_GROUP_TITLES[id] ?? bucket.rules[0]?.categoryLabel ?? id,
      bytes: bucket.bytes,
      count: bucket.rules.length,
      rules: bucket.rules.sort((left, right) => right.bytes - left.bytes),
    }))
    .sort((left, right) => {
      const leftIndex = GROUP_ORDER.indexOf(left.id as (typeof GROUP_ORDER)[number]);
      const rightIndex = GROUP_ORDER.indexOf(right.id as (typeof GROUP_ORDER)[number]);
      return (leftIndex < 0 ? 99 : leftIndex) - (rightIndex < 0 ? 99 : rightIndex);
    });
});

const listedRules = computed(() => {
  if (activeGroup.value === 'all') return visibleRules.value;
  return groups.value.find(group => group.id === activeGroup.value)?.rules ?? [];
});

const selectableBytes = computed(() =>
  selectableNowRules.value.reduce((total, rule) => total + rule.bytes, 0)
);
const adminLockedBytes = computed(() =>
  adminLockedRules.value.reduce((total, rule) => total + rule.bytes, 0)
);
const unavailableBytes = computed(() =>
  unavailableRules.value.reduce((total, rule) => total + rule.bytes, 0)
);
const selectedRules = computed(() => visibleRules.value.filter(rule => props.selected.has(rule.ruleId)));
const selectedBytes = computed(() => selectedRules.value.reduce((total, rule) => total + rule.bytes, 0));
/** Windows empties the Recycle Bin for good; nothing there is rebuilt later. */
const RECYCLE_BIN_RULE_ID = 'special.windows-recycle-bin';

function isRecycleBin(rule: PresentedScanRuleResult): boolean {
  return rule.ruleId === RECYCLE_BIN_RULE_ID;
}

function isCustomRule(rule: PresentedScanRuleResult): boolean {
  return rule.ruleId.startsWith('custom.');
}

const adminRequiredSet = computed(() => new Set(props.adminRequired));

function lockedByAdmin(rule: PresentedScanRuleResult): boolean {
  return !props.elevated && adminRequiredSet.value.has(rule.ruleId);
}

const selectableListed = computed(() =>
  listedRules.value.filter(rule => rule.selectable && !lockedByAdmin(rule))
);
const allListedSelected = computed(
  () => selectableListed.value.length > 0 && selectableListed.value.every(rule => props.selected.has(rule.ruleId))
);

function toggleGroup(groupId: string) {
  activeGroup.value = groupId;
  expandedRuleId.value = null;
}

function toggleRow(rule: PresentedScanRuleResult) {
  // Expanding is read-only. Selection changes only through the checkbox so that
  // inspecting a risky rule can never silently arm it for deletion.
  expandedRuleId.value = expandedRuleId.value === rule.ruleId ? null : rule.ruleId;
}

function toggleCheckbox(rule: PresentedScanRuleResult, event: Event) {
  event.stopPropagation();
  if (rule.selectable && !lockedByAdmin(rule)) emit('toggle', rule.ruleId);
}

function toggleSelectAll() {
  emit(
    'selectMany',
    selectableListed.value.map(rule => rule.ruleId),
    !allListedSelected.value
  );
}

const statusLabel = (rule: PresentedScanRuleResult): string | null => {
  if (rule.status === 'requiresElevation') return '需管理员';
  if (rule.status === 'requiresClose') return '需关闭应用';
  if (rule.status === 'limited') return '部分可清理';
  return null;
};

function sourceList(rule: PresentedScanRuleResult): string[] {
  return rule.sources.slice(0, 6).map(source => source.path);
}

function groupLabel(groupId: string): string {
  return CLEANUP_GROUP_TITLES[groupId] ?? groupId;
}
</script>

<template>
  <div class="result">
    <aside class="rail">
      <button class="rail-item" :class="{ active: activeGroup === 'all' }" @click="toggleGroup('all')">
        <span class="rail-label">全部</span>
        <span class="rail-bytes">{{ formatBytes(selectableBytes) }}</span>
      </button>
      <button
        v-for="group in groups"
        :key="group.id"
        class="rail-item"
        :class="{ active: activeGroup === group.id }"
        @click="toggleGroup(group.id)"
      >
        <span class="rail-label">{{ group.label }}</span>
        <span class="rail-bytes">{{ formatBytes(group.bytes) }}</span>
      </button>
    </aside>

    <section class="content">
      <div class="summary">
        <div class="summary-main">
          <strong>{{ formatCount(selectableNowRules.length) }}</strong> 项可清理 ·
          <strong>预计 {{ formatBytes(selectableBytes) }}</strong>
          <span v-if="adminLockedRules.length" class="summary-extra">
            · 需管理员 {{ formatCount(adminLockedRules.length) }} 项（{{ formatBytes(adminLockedBytes) }}）
          </span>
          <span v-if="unavailableRules.length" class="summary-extra">
            · 暂不可选 {{ formatCount(unavailableRules.length) }} 项（{{ formatBytes(unavailableBytes) }}）
          </span>
          <span v-if="scan.missingCustomRootCount" class="missing">
            · {{ scan.missingCustomRootCount }} 个自定义路径当前不可用（磁盘未挂载或被移动）
          </span>
        </div>
        <div class="summary-actions">
          <button class="link" :disabled="busy" @click="toggleSelectAll()">
            {{ allListedSelected ? '取消全选' : '全选本页' }}
          </button>
          <button class="link" :disabled="busy" @click="emit('rescan')">重新扫描</button>
        </div>
      </div>

      <ul class="rows">
        <li v-for="rule in listedRules" :key="rule.ruleId" class="row" :class="{ open: expandedRuleId === rule.ruleId }">
          <div class="row-main" @click="toggleRow(rule)">
            <label class="check" @click.stop>
              <input
                type="checkbox"
                :checked="selected.has(rule.ruleId)"
                :disabled="!rule.selectable || busy || lockedByAdmin(rule)"
                @change="toggleCheckbox(rule, $event)"
              />
              <span class="box" aria-hidden="true"></span>
            </label>
            <img v-if="icons[rule.ruleId]" class="row-icon" :src="icons[rule.ruleId]" alt="" />
            <div class="row-text">
              <div class="row-title">
                <span class="name">{{ rule.name }}</span>
                <span v-if="isRecycleBin(rule)" class="chip">永久删除</span>
                <span v-else-if="rule.risk === 'recoverable' && !isCustomRule(rule)" class="chip">需重建</span>
                <span v-if="lockedByAdmin(rule)" class="chip warn">需管理员</span>
                <span v-else-if="statusLabel(rule)" class="chip warn">{{ statusLabel(rule) }}</span>
              </div>
              <div class="row-meta">
                <span v-if="activeGroup === 'all'" class="row-group">{{ groupLabel(rule.group) }} · </span>
                {{ formatCount(rule.fileCount) }} 个文件<template v-if="rule.sourceCount > 0"> · {{ rule.sourceCount }} 个位置</template>
              </div>
            </div>
            <span class="size">{{ formatBytes(rule.bytes) }}</span>
            <svg class="caret" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
            </svg>
          </div>

          <div v-if="expandedRuleId === rule.ruleId" class="row-detail">
            <p v-if="rule.description" class="detail-line">{{ rule.description }}</p>
            <p v-if="rule.impact" class="detail-line muted">影响：{{ rule.impact }}</p>
            <p v-if="rule.runningProcesses.length" class="detail-line muted">
              正在运行、会占用这里的程序：{{ rule.runningProcesses.join('、') }}
            </p>
            <ul class="paths">
              <li v-for="path in sourceList(rule)" :key="path" :title="path">{{ path }}</li>
              <li v-if="rule.sourceCount > sourceList(rule).length" class="muted">
                还有 {{ rule.sourceCount - sourceList(rule).length }} 个位置…
              </li>
            </ul>
          </div>
        </li>
        <li v-if="!listedRules.length" class="empty">这一分类没有需要清理的内容</li>
      </ul>

      <footer class="footer">
        <span class="selection">
          已选 {{ formatCount(selectedRules.length) }} 项 · 预计 {{ formatBytes(selectedBytes) }}
        </span>
        <button class="clean" :disabled="!selectedRules.length || busy" @click="emit('clean')">
          清理选中项
        </button>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.result {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
}

.rail {
  display: flex;
  flex: 0 0 158px;
  flex-direction: column;
  gap: 2px;
  padding: 10px 8px;
  overflow-y: auto;
  border-right: 1px solid var(--border);
  background: var(--bg-soft);
}

.rail-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 7px 9px;
  border-radius: 7px;
  text-align: left;
  color: var(--text-soft);
}

.rail-item:hover {
  background: var(--surface);
}

.rail-item.active {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--border-strong);
  color: var(--text);
}

.rail-label {
  font-size: 12px;
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail-bytes {
  color: var(--text-faint);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
}

.content {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.summary {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 14px;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-soft);
}

.missing {
  color: var(--text-faint);
  font-size: 11px;
}

.summary-extra {
  color: var(--text-faint);
  font-size: 11px;
}

.summary-main strong {
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.summary-actions {
  display: flex;
  gap: 12px;
}

.link {
  color: var(--accent-strong);
  font-size: 11.5px;
}

.link:hover:not(:disabled) {
  text-decoration: underline;
}

.rows {
  flex: 1 1 auto;
  margin: 0;
  padding: 4px 6px 8px;
  overflow-y: auto;
  list-style: none;
}

.row {
  border-radius: 8px;
}

.row:hover {
  background: var(--surface-muted);
}

.row.open {
  background: var(--surface-muted);
}

.row-main {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 8px;
}

.check {
  position: relative;
  display: grid;
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
  margin-left: -5px;
  place-items: center;
  cursor: pointer;
}

.check input {
  position: absolute;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.box {
  width: 15px;
  height: 15px;
  border: 1.5px solid var(--border-strong);
  border-radius: 4px;
  background: var(--surface);
}

.check input:checked + .box {
  border-color: var(--accent);
  background: var(--accent);
}

.check input:checked + .box::after {
  display: block;
  width: 7px;
  height: 4px;
  margin: -2px auto 0;
  border-bottom: 2px solid #fff;
  border-left: 2px solid #fff;
  content: '';
  transform: rotate(-45deg);
}

.check input:disabled + .box {
  background: var(--surface-muted);
  opacity: 0.55;
}

.row-icon {
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  border-radius: 5px;
}

.row-text {
  flex: 1 1 auto;
  min-width: 0;
}

.row-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.name {
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chip {
  flex: 0 0 auto;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 9.5px;
  line-height: 15px;
}

.chip.warn {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  color: var(--text-faint);
}

.row-meta {
  margin-top: 1px;
  color: var(--text-faint);
  font-size: 10.5px;
}

.row-group {
  color: var(--accent-strong);
  opacity: 0.85;
}

.size {
  flex: 0 0 auto;
  color: var(--text-soft);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.caret {
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  color: var(--text-faint);
  transition: transform 0.12s ease;
}

.row.open .caret {
  transform: rotate(90deg);
}

.row-detail {
  display: grid;
  gap: 4px;
  padding: 0 10px 9px 32px;
}

.detail-line {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
}

.muted {
  color: var(--text-faint);
}

.paths {
  max-height: 96px;
  margin: 2px 0 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.paths li {
  overflow: hidden;
  color: var(--text-soft);
  font-size: 10.5px;
  line-height: 1.55;
  text-overflow: ellipsis;
  white-space: nowrap;
  direction: rtl;
  text-align: left;
}

.empty {
  padding: 24px 10px;
  color: var(--text-faint);
  font-size: 12px;
  text-align: center;
}

.footer {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-soft);
}

.selection {
  color: var(--text-soft);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.clean {
  padding: 7px 16px;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  box-shadow: 0 6px 14px rgb(229 103 10 / 22%);
}

.clean:hover:not(:disabled) {
  background: var(--accent-strong);
}
</style>
