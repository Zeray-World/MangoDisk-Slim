<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { PermanentDeleteCandidate } from '@/lib/models/filesystem/permanent-delete';
import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { DuplicateFileEntry, DuplicateGroup } from '@/lib/models/storage/duplicate-file';
import { describeFeatureError, featureApi, systemMountPoint } from '@/mini/features';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const MINIMUMS = [
  { label: '1 MB', bytes: 1024 * 1024 },
  { label: '10 MB', bytes: 10 * 1024 * 1024 },
  { label: '100 MB', bytes: 100 * 1024 * 1024 },
];
const PAGE_SIZE = 40;

const root = ref('');
const minimum = ref(MINIMUMS[0]?.bytes ?? 1_048_576);
const scanning = ref(false);
const deleting = ref(false);
const loadingMore = ref(false);
const canceling = ref(false);
const scanId = ref(0);
const groups = ref<DuplicateGroup[]>([]);
const totalGroupCount = ref(0);
const reclaimableBytes = ref(0);
const progress = ref<TraversalProgress | null>(null);
const selected = ref(new Set<string>());
const expanded = ref<string | null>(null);
const error = ref('');
const message = ref('');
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

function toggleEntry(entry: DuplicateFileEntry) {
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

function toggleGroup(groupId: string) {
  expanded.value = expanded.value === groupId ? null : groupId;
}

async function scan() {
  if (busy.value) return;
  error.value = '';
  message.value = '';
  resetConfirm();
  scanning.value = true;
  progress.value = null;
  groups.value = [];
  totalGroupCount.value = 0;
  reclaimableBytes.value = 0;
  selected.value = new Set();
  expanded.value = null;
  try {
    const base = root.value || (await systemMountPoint());
    root.value = base;
    const result = await featureApi.duplicates.findWithProgress(
      [{ path: base, mode: 'cleanable' }],
      minimum.value,
      value => {
        progress.value = value;
      }
    );
    scanId.value = result.scanId;
    groups.value = result.groups;
    totalGroupCount.value = result.totalGroupCount;
    reclaimableBytes.value = result.reclaimableBytes;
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
  loadingMore.value = true;
  error.value = '';
  try {
    const page = await featureApi.duplicates.page(scanId.value, groups.value.length, PAGE_SIZE);
    const known = new Set(groups.value.map(group => group.id));
    const appended = page.groups.filter(group => !known.has(group.id));
    groups.value = [...groups.value, ...appended];
    if (page.nextOffset === null) totalGroupCount.value = groups.value.length;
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
  message.value = '';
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
    const removed = new Set(deleted.removedPaths);
    const remaining: DuplicateGroup[] = [];
    for (const group of groups.value) {
      const entries = group.entries.filter(entry => !removed.has(entry.path));
      if (entries.length < 2) continue;
      const hasProtected = entries.some(entry => entry.deletePolicy === 'protected');
      const reclaimable = hasProtected
        ? entries
            .filter(entry => entry.deletePolicy === 'cleanable')
            .reduce((sum, entry) => sum + entry.allocatedBytes, 0)
        : entries.reduce((sum, entry) => sum + entry.allocatedBytes, 0) -
          Math.min(...entries.map(entry => entry.allocatedBytes));
      remaining.push({ ...group, entries, reclaimableBytes: reclaimable });
    }
    const removedGroups = groups.value.length - remaining.length;
    groups.value = remaining;
    totalGroupCount.value = Math.max(remaining.length, totalGroupCount.value - removedGroups);
    selected.value = defaultSelection(remaining);
    reclaimableBytes.value = remaining.reduce((sum, group) => sum + group.reclaimableBytes, 0);
    message.value = `已永久删除 ${formatCount(deleted.removedPaths.length)} 个副本，释放 ${formatBytes(deleted.releasedBytes)}${
      deleted.failed.length ? `；${deleted.failed.length} 项失败（可能被占用或无权限）` : ''
    }。`;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  root.value = await systemMountPoint();
});

onUnmounted(() => {
  if (confirmTimer) window.clearTimeout(confirmTimer);
});
</script>

<template>
  <MdFeatureShell title="重复文件清理" :subtitle="root" :busy="busy" @back="emit('back')">
    <div class="f-toolbar">
      <span>扫描范围：{{ root || '系统盘' }}</span>
      <span>最小大小：</span>
      <button
        v-for="preset in MINIMUMS"
        :key="preset.bytes"
        class="f-pill"
        :class="{ active: minimum === preset.bytes }"
        :disabled="busy"
        @click="minimum = preset.bytes"
      >
        {{ preset.label }}
      </button>
      <button class="f-btn" :disabled="busy" @click="scan">重新扫描</button>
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
      <p v-if="message" class="f-msg">{{ message }}</p>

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
                  :disabled="entry.deletePolicy !== 'cleanable'"
                  @change="toggleEntry(entry)"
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
      <div v-else-if="!scanning" class="f-empty">
        {{ scanId ? '没有找到重复文件' : '点击「重新扫描」查找系统盘里的重复文件' }}
      </div>
      <div v-if="hasMore && groups.length" style="display: flex; justify-content: center">
        <button class="f-btn" :disabled="busy" @click="loadMore">
          {{ loadingMore ? '正在加载…' : `加载更多（已显示 ${groups.length}/${totalGroupCount} 组）` }}
        </button>
      </div>
      <p v-if="groups.length" class="f-note">
        每组默认保留一份；点组标题可展开查看每个副本，永久删除后无法恢复。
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
