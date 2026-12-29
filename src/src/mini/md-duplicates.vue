<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { PermanentDeleteCandidate } from '@/lib/models/filesystem/permanent-delete';
import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { DuplicateFileEntry, DuplicateGroup } from '@/lib/models/storage/duplicate-file';
import type { VolumeInfo } from '@/lib/models/storage/volume';
import {
  describeFeatureError,
  featureApi,
  listDisks,
  pickFolder,
  systemMountPoint,
} from '@/mini/features';
import type { PermanentDeleteBatchResult } from '@/lib/models/filesystem/permanent-delete';
import MdDeleteReceipt from '@/mini/md-delete-receipt.vue';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const MINIMUMS = [
  { label: '1 MB', bytes: 1024 * 1024 },
  { label: '10 MB', bytes: 10 * 1024 * 1024 },
  { label: '100 MB', bytes: 100 * 1024 * 1024 },
];
const PAGE_SIZE = 40;

const disks = ref<VolumeInfo[]>([]);
const roots = ref<string[]>([]);
const presetBytes = ref(MINIMUMS[0]?.bytes ?? 1_048_576);
const customMb = ref('');
const minimum = computed(() => {
  const mb = Number(customMb.value);
  return String(customMb.value).trim() && Number.isFinite(mb) && mb > 0
    ? Math.max(1, Math.floor(mb * 1024 * 1024))
    : presetBytes.value;
});
const scanning = ref(false);
const deleting = ref(false);
const loadingMore = ref(false);
const canceling = ref(false);
const scanId = ref(0);
const groups = ref<DuplicateGroup[]>([]);
const totalGroupCount = ref(0);
const protectedRoots = ref<string[]>([]);
const progress = ref<TraversalProgress | null>(null);
const selected = ref(new Set<string>());
const expanded = ref<string | null>(null);
const error = ref('');
const receipt = ref<PermanentDeleteBatchResult | null>(null);
const confirmArmed = ref(false);
let confirmTimer = 0;

const busy = computed(() => scanning.value || deleting.value || loadingMore.value);
watch(busy, value => emit('busy', value));

const selectedCount = computed(() => selected.value.size);
const selectedReclaimable = computed(() => {
  let total = 0;
  for (const group of groups.value) {
    for (const entry of group.entries) {
      if (selected.value.has(entry.path)) total += entry.allocatedBytes;
    }
  }
  return total;
});
const hasMore = computed(() => groups.value.length < totalGroupCount.value);

function resetConfirm() {
  confirmArmed.value = false;
  if (confirmTimer) window.clearTimeout(confirmTimer);
  confirmTimer = 0;
}

function clearResults() {
  resetConfirm();
  scanId.value = 0;
  groups.value = [];
  totalGroupCount.value = 0;
  selected.value = new Set();
  expanded.value = null;
}

watch([roots, minimum, protectedRoots], () => {
  clearResults();
  receipt.value = null;
  error.value = '';
}, { flush: 'sync' });

function toggleProtection(path: string) {
  if (busy.value) return;
  protectedRoots.value = protectedRoots.value.includes(path)
    ? protectedRoots.value.filter(root => root !== path)
    : [...protectedRoots.value, path];
}

function defaultSelection(list: DuplicateGroup[]): Set<string> {
  const next = new Set<string>();
  for (const group of list) {
    const hasProtected = group.entries.some(entry => entry.deletePolicy === 'protected');
    group.entries.forEach((entry, index) => {
      if (entry.deletePolicy !== 'cleanable') return;
      if (!hasProtected && index === 0) return;
      next.add(entry.path);
    });
  }
  return next;
}

function entrySelected(path: string): boolean {
  return selected.value.has(path);
}

function toggleEntry(group: DuplicateGroup, entry: DuplicateFileEntry, event: Event) {
  if (busy.value) return;
  resetConfirm();
  error.value = '';
  if (!entrySelected(entry.path) && group.entries.every(row => row === entry || entrySelected(row.path))) {
    (event.target as HTMLInputElement).checked = false;
    error.value = '每组至少保留一份。请先取消勾选要保留的副本。';
    return;
  }
  if (entry.deletePolicy !== 'cleanable') return;
  const next = new Set(selected.value);
  if (next.has(entry.path)) next.delete(entry.path);
  else next.add(entry.path);
  selected.value = next;
  resetConfirm();
}

function resetSelection() {
  selected.value = defaultSelection(groups.value);
  resetConfirm();
}

function choosePreset(bytes: number) {
  presetBytes.value = bytes;
  customMb.value = '';
}

function diskSelected(mountPoint: string): boolean {
  return roots.value.includes(mountPoint);
}

function toggleDisk(mountPoint: string) {
  if (busy.value) return;
  roots.value = diskSelected(mountPoint)
    ? roots.value.filter(root => root !== mountPoint)
    : [...roots.value, mountPoint];
}

async function addFolder() {
  if (busy.value) return;
  try {
    const folder = await pickFolder('选择要查找重复文件的文件夹');
    if (folder && !roots.value.includes(folder)) roots.value = [...roots.value, folder];
  } catch (failure) {
    error.value = describeFeatureError(failure);
  }
}

function removeRoot(path: string) {
  if (busy.value) return;
  roots.value = roots.value.filter(root => root !== path);
}

function toggleGroup(groupId: string) {
  expanded.value = expanded.value === groupId ? null : groupId;
}

async function scan() {
  if (busy.value) return;
  error.value = '';
  receipt.value = null;
  if (!roots.value.length) {
    error.value = '请先选择至少一个扫描位置（磁盘或文件夹）。';
    return;
  }
  if (roots.value.every(root => protectedRoots.value.includes(root))) {
    error.value = '所有位置都设为仅比对，请添加至少一个可清理位置。';
    return;
  }
  resetConfirm();
  scanning.value = true;
  scanId.value = 0;
  progress.value = null;
  groups.value = [];
  totalGroupCount.value = 0;
  selected.value = new Set();
  expanded.value = null;
  try {
    const result = await featureApi.duplicates.findWithProgress(
      roots.value.map(path => ({ path, mode: protectedRoots.value.includes(path) ? 'protected' : 'cleanable' })),
      minimum.value,
      value => {
        progress.value = value;
      }
    );
    scanId.value = result.scanId;
    groups.value = result.groups;
    totalGroupCount.value = result.totalGroupCount;
    selected.value = defaultSelection(result.groups);
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    scanning.value = false;
  }
}

async function cancelScan() {
  if (!scanning.value || canceling.value) return;
  canceling.value = true;
  try {
    await featureApi.duplicates.cancel();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    canceling.value = false;
  }
}

async function loadMore() {
  if (busy.value || !scanId.value || !hasMore.value) return;
  resetConfirm();
  loadingMore.value = true;
  error.value = '';
  try {
    const page = await featureApi.duplicates.page(scanId.value, groups.value.length, PAGE_SIZE);
    const known = new Set(groups.value.map(group => group.id));
    const appended = page.groups.filter(group => !known.has(group.id));
    groups.value = [...groups.value, ...appended];
    totalGroupCount.value = page.totalCount;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    loadingMore.value = false;
  }
}

async function removeSelected() {
  if (busy.value || !scanId.value || !selectedCount.value) return;
  if (!confirmArmed.value) {
    confirmArmed.value = true;
    confirmTimer = window.setTimeout(() => {
      confirmArmed.value = false;
      confirmTimer = 0;
    }, 3500);
    return;
  }
  resetConfirm();
  error.value = '';
  receipt.value = null;
  deleting.value = true;
  const candidates: PermanentDeleteCandidate[] = [];
  for (const group of groups.value) {
    for (const entry of group.entries) {
      if (!selected.value.has(entry.path)) continue;
      candidates.push({
        path: entry.path,
        expectedBytes: entry.bytes,
        expectedModifiedAtMs: entry.modifiedAtMs,
      });
    }
  }
  try {
    const deleted = await featureApi.duplicates.deletePermanently(scanId.value, candidates);
    receipt.value = deleted;
    const beforeGroups = groups.value;
    const beforeTotal = totalGroupCount.value;
    selected.value = new Set();
    groups.value = [];
    totalGroupCount.value = 0;
    expanded.value = null;
    if (deleted.failed.some(item => item.partial)) {
      scanId.value = 0;
      error.value = '有目录仅部分删除，请重新扫描后核对。';
      return;
    }
    // Core compacts surviving groups; refill from page 0, or compact locally so remaining pages stay reachable.
    try {
      const page = await featureApi.duplicates.page(scanId.value, 0, PAGE_SIZE);
      groups.value = page.groups;
      totalGroupCount.value = typeof page.totalCount === 'number' ? page.totalCount : page.groups.length;
    } catch {
      const removed = new Set(deleted.removedPaths ?? candidates.map(item => item.path));
      const remaining: DuplicateGroup[] = [];
      for (const group of beforeGroups) {
        const entries = group.entries.filter(entry => !removed.has(entry.path));
        if (entries.length < 2) continue;
        const hasProtected = entries.some(entry => entry.deletePolicy === 'protected');
        const reclaimable = hasProtected
          ? entries.filter(entry => entry.deletePolicy === 'cleanable').reduce((sum, entry) => sum + entry.allocatedBytes, 0)
          : entries.reduce((sum, entry) => sum + entry.allocatedBytes, 0) -
            Math.min(...entries.map(entry => entry.allocatedBytes));
        remaining.push({ ...group, entries, reclaimableBytes: reclaimable });
      }
      groups.value = remaining;
      totalGroupCount.value = Math.max(remaining.length, beforeTotal - (beforeGroups.length - remaining.length));
    }
  } catch (failure) {
    clearResults();
    error.value = describeFeatureError(failure) + ' 请重新扫描以核对结果。';
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  const [list, system] = await Promise.all([listDisks(), systemMountPoint()]);
  disks.value = list;
  roots.value = [system];
});

onUnmounted(() => {
  if (confirmTimer) window.clearTimeout(confirmTimer);
});
</script>

<template>
  <MdFeatureShell title="重复文件清理" :subtitle="roots.join('、')" :busy="busy" @back="emit('back')">
    <div class="f-toolbar">
      <span>扫描位置：</span>
      <button
        v-for="disk in disks"
        :key="disk.mountPoint"
        class="f-pill"
        :class="{ active: diskSelected(disk.mountPoint) }"
        :disabled="busy"
        :title="disk.mountPoint"
        @click="toggleDisk(disk.mountPoint)"
      >
        {{ disk.name || '磁盘' }} ({{ disk.mountPoint }})
      </button>
      <button class="f-btn" :disabled="busy" @click="addFolder">+ 文件夹…</button>
    </div>
    <div class="f-toolbar">
      <span v-for="path in roots" :key="path" class="f-path-chip" :title="path">
        <span class="root-name">{{ path }}</span>
        <button :disabled="busy" :aria-pressed="protectedRoots.includes(path)" @click="toggleProtection(path)">
          {{ protectedRoots.includes(path) ? '仅比对 · 受保护' : '可清理' }}
        </button>
        <button :disabled="busy" @click="removeRoot(path)">×</button>
      </span>
      <span v-if="!roots.length" class="f-meta">还没有选择扫描位置</span>
    </div>
    <div class="f-toolbar">
      <span>最小大小：</span>
      <button
        v-for="preset in MINIMUMS"
        :key="preset.bytes"
        class="f-pill"
        :class="{ active: !String(customMb).trim() && presetBytes === preset.bytes }"
        :disabled="busy"
        @click="choosePreset(preset.bytes)"
      >
        {{ preset.label }}
      </button>
      <input
        v-model="customMb"
        class="f-size-input"
        type="number"
        min="0.1"
        step="0.1"
        placeholder="自定义 MB"
        :disabled="busy"
      />
      <span>MB</span>
      <button class="f-btn" :disabled="busy" @click="scan">{{ scanId ? '重新扫描' : '开始扫描' }}</button>
    </div>

    <div v-if="scanning" class="f-progress">
      <strong>{{ formatBytes(progress?.foundBytes ?? 0) }}</strong>
      <span>正在查找重复文件… 已检查 {{ formatCount(progress?.itemsScanned ?? 0) }} 个文件</span>
      <p class="f-path">{{ progress?.currentPath || '—' }}</p>
      <button class="f-btn" :disabled="canceling" @click="cancelScan">
        {{ canceling ? '正在停止…' : '取消扫描' }}
      </button>
    </div>

    <template v-else>
      <p v-if="error" class="f-msg error">{{ error }}</p>
      <MdDeleteReceipt v-if="receipt" :receipt="receipt" />

      <ul v-if="groups.length" class="f-list">
        <li v-for="group in groups" :key="group.id" class="f-group">
          <div class="f-group-head" @click="toggleGroup(group.id)">
            <span class="f-name">{{ group.entries[0]?.name || '重复文件' }}</span>
            <span class="f-chip">{{ group.entries.length }} 份</span>
            <span class="f-chip warn">每份 {{ formatBytes(group.bytesPerFile) }}</span>
            <span class="f-size" style="margin-left: auto">可释放 {{ formatBytes(group.reclaimableBytes) }}</span>
            <span class="f-meta">{{ expanded === group.id ? '▾' : '▸' }}</span>
          </div>
          <div v-if="expanded === group.id" class="f-entries">
            <div v-for="entry in group.entries" :key="entry.path" class="f-entry">
              <label class="f-check">
                <input
                  type="checkbox"
                  :checked="entrySelected(entry.path)"
                  :disabled="busy || entry.deletePolicy !== 'cleanable'"
                  @change="toggleEntry(group, entry, $event)"
                />
                <span class="f-box" aria-hidden="true"></span>
              </label>
              <div class="f-text">
                <span class="f-name">{{ entry.name }}</span>
                <span class="f-meta" :title="entry.path">{{ entry.parentPath }}</span>
              </div>
              <span v-if="entry.deletePolicy === 'protected'" class="f-chip warn">受保护</span>
              <span class="f-size">{{ formatBytes(entry.allocatedBytes) }}</span>
            </div>
          </div>
        </li>
      </ul>
      <div v-else-if="!scanning && !hasMore && !deleting && !error" class="f-empty">
        {{ scanId ? '没有找到重复文件' : '点击位置旁的“可清理”可切换成“仅比对”，保护原件后开始扫描' }}
      </div>
      <div v-if="hasMore" style="display: flex; justify-content: center">
        <button class="f-btn" :disabled="busy" @click="loadMore">
          {{ loadingMore ? '正在加载…' : `加载更多（已显示 ${groups.length}/${totalGroupCount} 组）` }}
        </button>
      </div>
      <p v-if="groups.length" class="f-note">
        每组至少保留一份。可设置原件目录仅比对。删除后取消全部勾选，永久删除无法恢复。
      </p>
    </template>

    <template v-if="groups.length && !scanning" #footer>
      <span>已选 {{ formatCount(selectedCount) }} 项 · 约 {{ formatBytes(selectedReclaimable) }}</span>
      <div style="display: flex; gap: 8px">
        <button class="f-btn" :disabled="busy" @click="resetSelection">恢复默认</button>
        <button
          class="f-primary"
          :class="{ 'f-danger armed': confirmArmed }"
          :disabled="busy || !selectedCount"
          @click="removeSelected"
        >
          {{ deleting ? '正在删除…' : confirmArmed ? '再点一次确认永久删除' : '永久删除所选副本' }}
        </button>
      </div>
    </template>
  </MdFeatureShell>
</template>

<style scoped>
.root-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.f-path-chip button[aria-pressed] { color: var(--accent-strong); font-size: 11px; }
.f-path-chip button[aria-pressed=true] { color: var(--ok); font-weight: 650; }
</style>
