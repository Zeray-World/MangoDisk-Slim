<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { AnalysisResult, DirectoryEntryInfo } from '@/lib/models/storage/analysis';
import type { VolumeInfo } from '@/lib/models/storage/volume';
import {
  describeFeatureError,
  featureApi,
  listDisks,
  pickFolder,
  systemMountPoint,
} from '@/mini/features';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const disks = ref<VolumeInfo[]>([]);
const mountPoint = ref('');
const currentPath = ref('');
const history = ref<string[]>([]);
const result = ref<AnalysisResult | null>(null);
const scanning = ref(false);
const deleting = ref(false);
const canceling = ref(false);
const progress = ref<TraversalProgress | null>(null);
const selected = ref(new Set<string>());
const error = ref('');
const message = ref('');
const confirmArmed = ref(false);
let confirmTimer = 0;

const busy = computed(() => scanning.value || deleting.value);
watch(busy, value => emit('busy', value));

const entries = computed<DirectoryEntryInfo[]>(() =>
  [...(result.value?.entries ?? [])].sort((left, right) => right.bytes - left.bytes)
);
const selectedCount = computed(() => selected.value.size);
const selectedBytes = computed(() =>
  entries.value.filter(entry => selected.value.has(entry.path)).reduce((sum, entry) => sum + entry.bytes, 0)
);

function resetConfirm() {
  confirmArmed.value = false;
  if (confirmTimer) window.clearTimeout(confirmTimer);
  confirmTimer = 0;
}

function protectedEntry(entry: DirectoryEntryInfo): boolean {
  return entry.deletionProtection != null;
}

function toggle(path: string) {
  const next = new Set(selected.value);
  if (next.has(path)) next.delete(path);
  else next.add(path);
  selected.value = next;
  resetConfirm();
}

function toggleAll() {
  const selectable = entries.value.filter(entry => !protectedEntry(entry));
  if (selected.value.size >= selectable.length && selectable.length > 0) {
    selected.value = new Set();
  } else {
    selected.value = new Set(selectable.map(entry => entry.path));
  }
  resetConfirm();
}

async function analyze(path: string, refresh: boolean): Promise<boolean> {
  // Only block concurrent analysis. Deletion calls this to refresh its result
  // while `deleting` is still true, so checking the combined busy flag would
  // skip the refresh after a permanent delete.
  if (scanning.value) return false;
  const previousPath = currentPath.value;
  error.value = '';
  message.value = '';
  resetConfirm();
  currentPath.value = path;
  scanning.value = true;
  progress.value = null;
  selected.value = new Set();
  try {
    result.value = await featureApi.analysis.analyzeWithProgress(path, refresh, 'standard', value => {
      progress.value = value;
    });
    return true;
  } catch (failure) {
    // Keep the header path aligned with the still-visible previous listing.
    currentPath.value = previousPath || path;
    error.value = describeFeatureError(failure);
    return false;
  } finally {
    scanning.value = false;
  }
}

async function startFrom(path: string) {
  history.value = [];
  await analyze(path, true);
}

async function scanRoot() {
  const base = mountPoint.value || (await systemMountPoint());
  mountPoint.value = base;
  await startFrom(base);
}

async function chooseRoot() {
  if (busy.value) return;
  try {
    const folder = await pickFolder('选择要分析的磁盘或文件夹');
    if (folder) await startFrom(folder);
  } catch (failure) {
    error.value = describeFeatureError(failure);
  }
}

async function drill(entry: DirectoryEntryInfo) {
  if (!entry.isDirectory || scanning.value) return;
  const previous = currentPath.value;
  if (await analyze(entry.path, false)) {
    history.value = [...history.value, previous];
  }
}

async function goUp() {
  if (scanning.value) return;
  const stack = [...history.value];
  const previous = stack.pop();
  if (!previous) return;
  history.value = stack;
  if (!(await analyze(previous, false))) {
    history.value = [...history.value, previous];
  }
}

async function cancelScan() {
  if (!scanning.value || canceling.value) return;
  canceling.value = true;
  try {
    await featureApi.analysis.cancel();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    canceling.value = false;
  }
}

async function removeSelected() {
  if (busy.value || !result.value || !selectedCount.value) return;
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
  const paths = [...selected.value];
  try {
    const deleted = await featureApi.analysis.deleteEntries(result.value.scanId, paths);
    const updated = deleted.updatedResults.find(item => item.root === result.value?.root);
    if (updated) {
      result.value = updated;
    } else if (!deleted.requiresRescan) {
      await analyze(currentPath.value, false);
    } else {
      await analyze(currentPath.value, true);
    }
    selected.value = new Set();
    message.value = `已永久删除 ${formatCount(deleted.removedPaths.length)} 项，释放 ${formatBytes(deleted.releasedBytes)}${
      deleted.failed.length ? `；${deleted.failed.length} 项失败（可能被占用、无权限或受系统保护）` : ''
    }。`;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    deleting.value = false;
  }
}

onMounted(async () => {
  const [list, system] = await Promise.all([listDisks(), systemMountPoint()]);
  disks.value = list;
  mountPoint.value = system;
});

onUnmounted(() => {
  if (confirmTimer) window.clearTimeout(confirmTimer);
});
</script>

<template>
  <MdFeatureShell title="磁盘空间分析" :subtitle="currentPath || mountPoint" :busy="busy" @back="emit('back')">
    <div class="f-toolbar">
      <span>分析位置：</span>
      <button
        v-for="disk in disks"
        :key="disk.mountPoint"
        class="f-pill"
        :disabled="busy"
        :title="disk.mountPoint"
        @click="startFrom(disk.mountPoint)"
      >
        {{ disk.name || '磁盘' }} ({{ disk.mountPoint }})
      </button>
      <button class="f-btn" :disabled="busy" @click="chooseRoot">+ 文件夹…</button>
    </div>
    <div class="f-toolbar">
      <button class="f-btn" :disabled="busy || !history.length" @click="goUp">← 上一级</button>
      <button v-if="result" class="f-btn" :disabled="busy" @click="analyze(currentPath, true)">
        重新分析当前目录
      </button>
      <span v-if="result" style="margin-left: auto">
        合计 {{ formatBytes(result.totalBytes) }} · {{ formatCount(result.entries.length) }} 项
      </span>
    </div>

    <div v-if="scanning" class="f-progress">
      <strong>{{ formatBytes(progress?.foundBytes ?? 0) }}</strong>
      <span>正在分析目录… 已扫描 {{ formatCount(progress?.itemsScanned ?? 0) }} 项</span>
      <p class="f-path">{{ progress?.currentPath || currentPath }}</p>
      <button class="f-btn" :disabled="canceling" @click="cancelScan">
        {{ canceling ? '正在停止…' : '取消分析' }}
      </button>
    </div>

    <template v-else>
      <p v-if="error" class="f-msg error">{{ error }}</p>
      <p v-if="message" class="f-msg">{{ message }}</p>

      <ul v-if="result" class="f-list">
        <li v-for="entry in entries" :key="entry.path" class="f-row">
          <label class="f-check" @click.stop>
            <input
              type="checkbox"
              :checked="selected.has(entry.path)"
              :disabled="protectedEntry(entry) || busy"
              @change="toggle(entry.path)"
            />
            <span class="f-box" aria-hidden="true"></span>
          </label>
          <div class="f-row-main" @click="entry.isDirectory ? drill(entry) : toggle(entry.path)">
            <div class="f-text">
              <span class="f-name">
                {{ entry.name }}
                <span v-if="protectedEntry(entry)" class="f-chip warn">受系统保护</span>
              </span>
              <span class="f-meta" :title="entry.path">
                {{ entry.isDirectory ? '目录' : '文件' }} · {{ formatCount(entry.fileCount) }} 个文件
              </span>
            </div>
            <span class="f-size">{{ formatBytes(entry.bytes) }}</span>
            <span v-if="entry.isDirectory" class="f-meta">›</span>
          </div>
        </li>
        <li v-if="!entries.length" class="f-empty">这个目录里没有可显示的内容</li>
      </ul>
      <div v-else class="f-empty">
        <div style="display: grid; gap: 10px; justify-items: center">
          <span>选择一个磁盘或文件夹，分析空间占用，找出最大的目录和文件</span>
          <div style="display: flex; gap: 8px">
            <button class="f-primary" @click="scanRoot">分析系统盘</button>
            <button class="f-btn" @click="chooseRoot">选择文件夹…</button>
          </div>
        </div>
      </div>
      <p v-if="result" class="f-note">点目录名进入下一层；勾选后永久删除，无法恢复。</p>
    </template>

    <template v-if="result && entries.length && !scanning" #footer>
      <span>已选 {{ formatCount(selectedCount) }} 项 · 约 {{ formatBytes(selectedBytes) }}</span>
      <div style="display: flex; gap: 8px">
        <button class="f-btn" :disabled="busy" @click="toggleAll">全选/取消</button>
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
