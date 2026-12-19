<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { LargeFilesResult, LargeFileScanMode } from '@/lib/models/storage/large-file';
import { describeFeatureError, featureApi, systemMountPoint } from '@/mini/features';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const MINIMUMS = [
  { label: '100 MB', bytes: 100 * 1024 * 1024 },
  { label: '500 MB', bytes: 500 * 1024 * 1024 },
  { label: '1 GB', bytes: 1024 * 1024 * 1024 },
];

const root = ref('');
const minimum = ref(MINIMUMS[0]?.bytes ?? 104_857_600);
const mode = ref<LargeFileScanMode>('quick');
const scanning = ref(false);
const deleting = ref(false);
const canceling = ref(false);
const result = ref<LargeFilesResult | null>(null);
const progress = ref<TraversalProgress | null>(null);
const selected = ref(new Set<string>());
const error = ref('');
const message = ref('');
const confirmArmed = ref(false);
let confirmTimer = 0;

const busy = computed(() => scanning.value || deleting.value);
watch(busy, value => emit('busy', value));

const entries = computed(() => result.value?.entries ?? []);
const selectedCount = computed(() => selected.value.size);

function resetConfirm() {
  confirmArmed.value = false;
  if (confirmTimer) window.clearTimeout(confirmTimer);
  confirmTimer = 0;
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
  message.value = '';
  resetConfirm();
  scanning.value = true;
  progress.value = null;
  selected.value = new Set();
  try {
    const base = root.value || (await systemMountPoint());
    root.value = base;
    result.value = await featureApi.largeFiles.findWithProgress(
      [base],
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
  if (busy.value || !result.value || !selected.value.size) return;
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
    const deleted = await featureApi.largeFiles.deletePermanently(result.value.scanId, paths);
    const removed = new Set(deleted.removedPaths);
    const entriesLeft = entries.value.filter(entry => !removed.has(entry.path));
    const totalBytes = entriesLeft.reduce((sum, entry) => sum + entry.bytes, 0);
    result.value = {
      ...result.value,
      entries: entriesLeft,
      returnedCount: entriesLeft.length,
      totalCount: Math.max(0, result.value.totalCount - removed.size),
      totalBytes,
    };
    selected.value = new Set();
    message.value = `已永久删除 ${formatCount(deleted.removedPaths.length)} 个文件，释放 ${formatBytes(deleted.releasedBytes)}${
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
  <MdFeatureShell title="大文件清理" :subtitle="root" :busy="busy" @back="emit('back')">
    <div class="f-toolbar">
      <span>扫描范围：{{ root || '系统盘' }}</span>
      <span>最小体积：</span>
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
      <span>模式：</span>
      <button class="f-pill" :class="{ active: mode === 'quick' }" :disabled="busy" @click="mode = 'quick'">
        快速
      </button>
      <button class="f-pill" :class="{ active: mode === 'complete' }" :disabled="busy" @click="mode = 'complete'">
        完整
      </button>
      <button class="f-btn" :disabled="busy" @click="scan">重新扫描</button>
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
      <p v-if="message" class="f-msg">{{ message }}</p>

      <ul v-if="result" class="f-list">
        <li v-for="entry in entries" :key="entry.path" class="f-row">
          <label class="f-check">
            <input type="checkbox" :checked="selected.has(entry.path)" @change="toggle(entry.path)" />
            <span class="f-box" aria-hidden="true"></span>
          </label>
          <div class="f-text">
            <span class="f-name">{{ entry.name }}</span>
            <span class="f-meta" :title="entry.path">{{ entry.parentPath }}</span>
          </div>
          <span class="f-size">{{ formatBytes(entry.bytes) }}</span>
        </li>
        <li v-if="!entries.length" class="f-empty">
          没有找到大于 {{ formatBytes(minimum) }} 的文件
        </li>
      </ul>
      <div v-else-if="!scanning" class="f-empty">
        点击「重新扫描」查找系统盘中的大文件
      </div>
      <p v-if="result" class="f-note">
        共 {{ formatCount(result.totalCount) }} 个文件，合计 {{ formatBytes(result.totalBytes) }}；永久删除后无法恢复。
      </p>
    </template>

    <template v-if="result && entries.length && !scanning" #footer>
      <span>已选 {{ formatCount(selectedCount) }} 项</span>
      <div style="display: flex; gap: 8px">
        <button class="f-btn" :disabled="busy" @click="toggleAll">
          {{ selectedCount >= entries.length ? '取消全选' : '全选' }}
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
