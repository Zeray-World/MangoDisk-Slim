<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { LargeFilesResult, LargeFileScanMode } from '@/lib/models/storage/large-file';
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
  { label: '50 MB', bytes: 50 * 1024 * 1024 },
  { label: '100 MB', bytes: 100 * 1024 * 1024 },
  { label: '500 MB', bytes: 500 * 1024 * 1024 },
  { label: '1 GB', bytes: 1024 * 1024 * 1024 },
];

const disks = ref<VolumeInfo[]>([]);
const roots = ref<string[]>([]);
const presetBytes = ref(MINIMUMS[1]?.bytes ?? 104_857_600);
const customMb = ref('');
const minimum = computed(() => {
  const mb = Number(customMb.value);
  return String(customMb.value).trim() && Number.isFinite(mb) && mb > 0
    ? Math.floor(Math.max(50, mb) * 1024 * 1024)
    : presetBytes.value;
});
const mode = ref<LargeFileScanMode>('quick');
const scanning = ref(false);
const deleting = ref(false);
const canceling = ref(false);
const result = ref<LargeFilesResult | null>(null);
const progress = ref<TraversalProgress | null>(null);
const selected = ref(new Set<string>());
const error = ref('');
const receipt = ref<PermanentDeleteBatchResult | null>(null);
const confirmArmed = ref(false);
let confirmTimer = 0;

const filtering = ref(false);
const busy = computed(() => scanning.value || deleting.value || filtering.value);
watch(busy, value => emit('busy', value));

const entries = computed(() => result.value?.entries ?? []);
const selectedCount = computed(() => selected.value.size);

function resetConfirm() {
  confirmArmed.value = false;
  if (confirmTimer) window.clearTimeout(confirmTimer);
  confirmTimer = 0;
}

// A result is only actionable for the exact roots and mode that produced it.
function invalidateResults() {
  resetConfirm();
  selected.value = new Set();
  result.value = null;
  receipt.value = null;
  error.value = '';
}

watch([roots, mode], invalidateResults, { flush: 'sync' });
watch(minimum, () => {
  resetConfirm();
  selected.value = new Set();
  receipt.value = null;
  error.value = '';
}, { flush: 'sync' });

const thresholdChanged = computed(() => !!result.value && result.value.minimumBytes !== minimum.value);
async function applyFilter() {
  if (busy.value || !result.value || !thresholdChanged.value) return;
  const id = result.value.scanId;
  invalidateResults();
  filtering.value = true;
  try {
    result.value = await featureApi.largeFiles.filter(id, minimum.value);
  } catch (failure) {
    error.value = describeFeatureError(failure) + ' 请重新扫描。';
  } finally {
    filtering.value = false;
  }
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
    const folder = await pickFolder('选择要扫描大文件的文件夹');
    if (folder && !roots.value.includes(folder)) roots.value = [...roots.value, folder];
  } catch (failure) {
    error.value = describeFeatureError(failure);
  }
}

function removeRoot(path: string) {
  if (busy.value) return;
  roots.value = roots.value.filter(root => root !== path);
}

function toggle(path: string) {
  const next = new Set(selected.value);
  if (next.has(path)) next.delete(path);
  else next.add(path);
  selected.value = next;
  resetConfirm();
}

function toggleAll() {
  if (selected.value.size >= entries.value.length) {
    selected.value = new Set();
  } else {
    selected.value = new Set(entries.value.map(entry => entry.path));
  }
  resetConfirm();
}

async function scan() {
  if (busy.value) return;
  error.value = '';
  receipt.value = null;
  if (!roots.value.length) {
    error.value = '请先选择至少一个扫描位置（磁盘或文件夹）。';
    return;
  }
  resetConfirm();
  scanning.value = true;
  result.value = null;
  progress.value = null;
  selected.value = new Set();
  try {
    result.value = await featureApi.largeFiles.findWithProgress(
      [...roots.value],
      minimum.value,
      mode.value,
      value => {
        progress.value = value;
      }
    );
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
    await featureApi.largeFiles.cancel();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    canceling.value = false;
  }
}

async function removeSelected() {
  if (busy.value || thresholdChanged.value || !result.value || !selected.value.size) return;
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
  const paths = [...selected.value];
  try {
    const deleted = await featureApi.largeFiles.deletePermanently(result.value.scanId, paths);
    receipt.value = deleted;
    selected.value = new Set();
    // Only Core retains the entries beyond the 2,000-row display limit.
    result.value = await featureApi.largeFiles.filter(result.value.scanId, minimum.value);
  } catch (failure) {
    result.value = null;
    selected.value = new Set();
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
  <MdFeatureShell title="大文件清理" :subtitle="roots.join('、')" :busy="busy" @back="emit('back')">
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
        {{ path }}
        <button :disabled="busy" @click="removeRoot(path)">×</button>
      </span>
      <span v-if="!roots.length" class="f-meta">还没有选择扫描位置</span>
    </div>
    <div class="f-toolbar">
      <span>最小体积：</span>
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
        min="50"
        step="50"
        placeholder="自定义 MB（≥50）"
        :disabled="busy"
      />
      <span>MB</span>
      <span>模式：</span>
      <button class="f-pill" :class="{ active: mode === 'quick' }" :disabled="busy" @click="mode = 'quick'">
        快速
      </button>
      <button class="f-pill" :class="{ active: mode === 'complete' }" :disabled="busy" @click="mode = 'complete'">
        完整
      </button>
      <button class="f-btn" :disabled="busy" @click="scan">{{ result ? '重新扫描' : '开始扫描' }}</button>
    </div>

    <div v-if="scanning" class="f-progress">
      <strong>{{ formatBytes(progress?.foundBytes ?? 0) }}</strong>
      <span>正在查找大文件… 已检查 {{ formatCount(progress?.itemsScanned ?? 0) }} 个文件</span>
      <p class="f-path">{{ progress?.currentPath || '—' }}</p>
      <button class="f-btn" :disabled="canceling" @click="cancelScan">
        {{ canceling ? '正在停止…' : '取消扫描' }}
      </button>
    </div>

    <template v-else>
      <p v-if="error" class="f-msg error">{{ error }}</p>
      <MdDeleteReceipt v-if="receipt" :receipt="receipt" />

      <div v-if="thresholdChanged || filtering" class="f-empty">
        <button class="f-btn" :disabled="busy" @click="applyFilter">
          {{ filtering ? '正在筛选…' : '按新大小筛选已有结果' }}
        </button>
      </div>
      <ul v-else-if="result" class="f-list">
        <li v-for="entry in entries" :key="entry.path" class="f-row">
          <label class="f-check">
            <input type="checkbox" :disabled="busy" :checked="selected.has(entry.path)" @change="toggle(entry.path)" />
            <span class="f-box" aria-hidden="true"></span>
          </label>
          <div class="f-text">
            <span class="f-name">{{ entry.name }}</span>
            <span class="f-meta" :title="entry.path">{{ entry.parentPath }}</span>
          </div>
          <span class="f-size">{{ formatBytes(entry.bytes) }}</span>
        </li>
        <li v-if="!entries.length" class="f-empty">
          没有找到大于或等于 {{ formatBytes(minimum) }} 的文件
        </li>
      </ul>
      <div v-else-if="!scanning" class="f-empty">
        选择磁盘或文件夹、设定最小体积后，点击「开始扫描」查找大文件
      </div>
      <p v-if="result && !thresholdChanged" class="f-note">
        已显示 {{ formatCount(result.returnedCount) }} / {{ formatCount(result.totalCount) }} 个文件，合计 {{ formatBytes(result.totalBytes) }}；永久删除后无法恢复。
      </p>
    </template>

    <template v-if="result && entries.length && !scanning && !thresholdChanged" #footer>
      <span>已选 {{ formatCount(selectedCount) }} 项</span>
      <div style="display: flex; gap: 8px">
        <button class="f-btn" :disabled="busy" @click="toggleAll">
          {{ selectedCount >= entries.length ? '取消全选' : '全选已显示' }}
        </button>
        <button
          class="f-primary"
          :class="{ 'f-danger armed': confirmArmed }"
          :disabled="busy || !selectedCount"
          @click="removeSelected"
        >
          {{ deleting ? '正在删除…' : confirmArmed ? '再点一次确认永久删除' : '永久删除所选' }}
        </button>
      </div>
    </template>
  </MdFeatureShell>
</template>
