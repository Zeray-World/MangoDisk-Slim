<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import type {
  PrivacyCategory,
  PrivacyDataKind,
  PrivacyExecutionPlan,
  PrivacyExecutionProgress,
  PrivacyImpact,
  PrivacyItem,
  PrivacyScanProgress,
  PrivacyScanResult,
  PrivacyTimeRange,
} from '@/lib/models/privacy/privacy';
import { describeFeatureError, featureApi } from '@/mini/features';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const RANGES: Array<{ label: string; value: PrivacyTimeRange }> = [
  { label: '全部时间', value: 'allTime' },
  { label: '最近 7 天', value: 'lastSevenDays' },
  { label: '今天', value: 'today' },
];

const KIND_LABELS: Record<PrivacyDataKind, string> = {
  browsingHistory: '浏览记录',
  downloadHistory: '下载记录',
  cookies: 'Cookie',
  siteStorage: '网站数据',
  sitePermissions: '网站权限',
  sessions: '登录会话',
  browserCache: '浏览器缓存',
  searchHistory: '搜索记录',
  websiteIcons: '网站图标',
  frequentlyVisitedSites: '常访问网站',
  addressBarShortcuts: '地址栏快捷方式',
  savedPasswords: '保存的密码',
  autofillData: '自动填充数据',
  currentClipboard: '当前剪贴板',
  clipboardHistory: '剪贴板历史',
  recentItems: '最近使用项目',
  recentApplications: '最近使用的应用',
  applicationUsageHistory: '应用使用记录',
  networkConnectionHistory: '网络连接历史',
  folderViewHistory: '文件夹视图记录',
  printerHistory: '打印记录',
  shellHistory: '命令历史',
  jumpLists: '跳转列表',
  runDialogHistory: '运行对话框记录',
  fileDialogHistory: '文件对话框记录',
  systemSearchHistory: '系统搜索记录',
  explorerPathHistory: '资源管理器路径记录',
  applicationCache: '应用缓存',
  applicationLogs: '应用日志',
  applicationSessions: '应用会话',
  editorLocalHistory: '编辑器本地历史',
  recentDocuments: '最近文档',
  recentProjects: '最近项目',
  recentConnections: '最近连接',
  playbackHistory: '播放记录',
  recentPaths: '最近路径',
  recentSearches: '最近搜索',
};

const CATEGORY_LABELS: Record<PrivacyCategory, string> = {
  browserActivity: '浏览器活动',
  browserAccountState: '浏览器账户状态',
  applicationActivity: '应用活动',
  systemActivity: '系统活动',
};

const IMPACT_LABELS: Record<PrivacyImpact, string> = {
  low: '影响较小',
  workflow: '可能影响使用习惯',
  signOut: '需要重新登录',
  crossDevice: '可能同步到其他设备',
  dataLoss: '可能丢失数据',
  unknown: '影响未知',
};

const STAGE_LABELS: Record<PrivacyScanProgress['stage'], string> = {
  discovering: '正在发现清理源',
  browser: '正在检查浏览器',
  application: '正在检查应用',
  system: '正在检查系统',
  finalizing: '正在收尾',
};

const timeRange = ref<PrivacyTimeRange>('allTime');
const scanning = ref(false);
const canceling = ref(false);
const scanProgress = ref<PrivacyScanProgress | null>(null);
const scan = ref<PrivacyScanResult | null>(null);
const selected = ref(new Set<string>());
const preparing = ref(false);
const executing = ref(false);
const plan = ref<PrivacyExecutionPlan | null>(null);
const execProgress = ref<PrivacyExecutionProgress | null>(null);
const error = ref('');
const message = ref('');

const busy = computed(() => scanning.value || preparing.value || executing.value);
watch(busy, value => emit('busy', value));
watch(timeRange, () => {
  scan.value = null;
  selected.value = new Set();
  plan.value = null;
  error.value = '';
  message.value = '';
});

const items = computed<PrivacyItem[]>(() =>
  (scan.value?.items ?? []).filter(
    item =>
      item.itemCount > 0 &&
      (item.capability === 'ready' ||
        item.capability === 'browserRunning' ||
        item.capability === 'applicationRunning')
  )
);
const selectedCount = computed(() => selected.value.size);

function kindLabel(item: PrivacyItem): string {
  return KIND_LABELS[item.kind] ?? item.kind;
}

function toggle(token: string) {
  const next = new Set(selected.value);
  if (next.has(token)) next.delete(token);
  else next.add(token);
  selected.value = next;
}

function selectAll() {
  if (selected.value.size >= items.value.length) selected.value = new Set();
  else selected.value = new Set(items.value.map(item => item.token));
}

async function startScan() {
  if (busy.value) return;
  error.value = '';
  message.value = '';
  plan.value = null;
  scanning.value = true;
  scanProgress.value = null;
  try {
    const result = await featureApi.privacy.scanWithProgress(timeRange.value, progress => {
      scanProgress.value = progress;
    });
    scan.value = result;
    selected.value = new Set(
      result.items
        .filter(
          item =>
            item.itemCount > 0 &&
            item.selectedByDefault &&
            (item.capability === 'ready' ||
              item.capability === 'browserRunning' ||
              item.capability === 'applicationRunning')
        )
        .map(item => item.token)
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
    await featureApi.privacy.cancelScan();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    canceling.value = false;
  }
}

async function beginClean() {
  if (busy.value || !scan.value || scan.value.timeRange !== timeRange.value || !selectedCount.value) return;
  error.value = '';
  message.value = '';
  preparing.value = true;
  try {
    const prepared = await featureApi.privacy.prepare(scan.value.scanId, [...selected.value]);
    plan.value = prepared;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    preparing.value = false;
  }
}

function cancelPlan() {
  plan.value = null;
}

async function confirmPlan() {
  const current = plan.value;
  if (!current || executing.value) return;
  executing.value = true;
  error.value = '';
  message.value = '';
  execProgress.value = null;
  try {
    if (current.requiresBrowserClose && current.browserCloseRequirements.length) {
      const sourceIds = current.browserCloseRequirements.map(requirement => requirement.sourceId);
      const graceful = await featureApi.privacy.closeBrowsers(current.planId, sourceIds, 'graceful');
      if (graceful.remainingProcessCount || graceful.failedTargetCount) {
        error.value = '浏览器尚未确认退出，未开始清理。请保存工作并关闭浏览器，或取消选择相关数据。';
        return;
      }
    }
    const result = await featureApi.privacy.executeWithProgress(current.planId, [], progress => {
      execProgress.value = progress;
    });
    const cleared = new Set(
      result.items.filter(item => item.status === 'cleared' || item.status === 'unchanged').map(item => item.token)
    );
    if (result.scan) {
      scan.value = result.scan;
    } else if (scan.value) {
      scan.value = {
        ...scan.value,
        items: scan.value.items.filter(item => !cleared.has(item.token)),
      };
    }
    selected.value = new Set([...selected.value].filter(token => !cleared.has(token)));
    message.value = `已清理 ${formatCount(result.affectedItemCount)} 条记录${
      result.failedItemCount ? `，${formatCount(result.failedItemCount)} 项失败` : ''
    }。`;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    executing.value = false;
    plan.value = null;
  }
}

async function cancelExecution() {
  if (!executing.value) return;
  try {
    await featureApi.privacy.cancelExecution();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  }
}

</script>

<template>
  <MdFeatureShell title="隐私清理" subtitle="浏览记录、Cookie、剪贴板等使用痕迹" :busy="busy" @back="emit('back')">
    <div class="f-toolbar">
      <span>时间范围：</span>
      <button
        v-for="range in RANGES"
        :key="range.value"
        class="f-pill"
        :class="{ active: timeRange === range.value }"
        :disabled="busy"
        @click="timeRange = range.value"
      >
        {{ range.label }}
      </button>
      <button class="f-btn" :disabled="busy" @click="startScan">重新扫描</button>
    </div>

    <div v-if="scanning" class="f-progress">
      <strong>{{ scanProgress ? `${scanProgress.completedSources}/${scanProgress.totalSources}` : '…' }}</strong>
      <span>
        {{ scanProgress ? STAGE_LABELS[scanProgress.stage] : '正在扫描…' }}
        {{ scanProgress?.sourceName ? `· ${scanProgress.sourceName}` : '' }}
      </span>
      <button class="f-btn" :disabled="canceling" @click="cancelScan">
        {{ canceling ? '正在停止…' : '取消扫描' }}
      </button>
    </div>

    <div v-else-if="plan" class="f-progress" style="justify-content: flex-start; padding-top: 14px">
      <strong>确认清理 {{ formatCount(plan.items.length) }} 项</strong>
      <p v-if="plan.requiresBrowserClose" class="f-msg" style="max-width: 560px">
        请先保存工作。仅请求正常关闭以下浏览器，未退出时停止清理。
        {{ plan.browserCloseRequirements.map(requirement => requirement.sourceName).join('、') }}。
        请先保存好浏览器里未提交的内容。
      </p>
      <ul class="f-list" style="width: 100%; max-width: 560px; flex: 0 1 auto; max-height: 220px">
        <li v-for="item in plan.items" :key="item.token" class="f-row">
          <div class="f-text">
            <span class="f-name">{{ item.sourceName }} · {{ KIND_LABELS[item.kind] ?? item.kind }}</span>
            <span class="f-meta">{{ formatCount(item.itemCount) }} 条 · {{ formatBytes(item.estimatedBytes) }}</span>
          </div>
        </li>
      </ul>
      <p v-if="error" class="f-msg error">{{ error }}</p>
      <div style="display: flex; gap: 10px">
        <button class="f-btn" :disabled="executing" @click="cancelPlan">取消</button>
        <button class="f-primary" :disabled="executing" @click="confirmPlan">
          {{ executing ? '正在清理…' : plan.requiresBrowserClose ? '关闭浏览器并清理' : '确认清理' }}
        </button>
        <button v-if="executing" class="f-btn" @click="cancelExecution">停止清理</button>
      </div>
      <p v-if="executing && execProgress" class="f-note">
        {{ execProgress.completedItemCount }}/{{ execProgress.totalItemCount }} ·
        {{ execProgress.currentSourceName || '' }} {{ execProgress.currentKind ? KIND_LABELS[execProgress.currentKind] : '' }}
      </p>
    </div>

    <template v-else>
      <p v-if="error" class="f-msg error">{{ error }}</p>
      <p v-if="message" class="f-msg">{{ message }}</p>

      <ul v-if="scan" class="f-list">
        <li v-for="item in items" :key="item.token" class="f-row">
          <label class="f-check">
            <input type="checkbox" :checked="selected.has(item.token)" :disabled="busy" @change="toggle(item.token)" />
            <span class="f-box" aria-hidden="true"></span>
          </label>
          <div class="f-text">
            <span class="f-name">
              {{ item.sourceName }} · {{ kindLabel(item) }}
              <span v-if="item.profileName" class="f-chip warn">{{ item.profileName }}</span>
            </span>
            <span class="f-meta">
              {{ CATEGORY_LABELS[item.category] }} · {{ formatCount(item.itemCount) }} 条 ·
              {{ IMPACT_LABELS[item.impact] }}
            </span>
          </div>
          <span class="f-size">{{ formatBytes(item.estimatedBytes) }}</span>
        </li>
        <li v-if="!items.length" class="f-empty">没有发现可清理的隐私痕迹</li>
      </ul>
      <div v-else class="f-empty">
        <div style="display: grid; gap: 10px; justify-items: center">
          <span>扫描浏览器与系统里留存的使用痕迹</span>
          <button class="f-primary" @click="startScan">开始扫描</button>
        </div>
      </div>
      <p v-if="scan" class="f-note">清理后部分数据（如登录状态）可能需要重新登录，操作无法恢复。</p>
    </template>

    <template v-if="scan && items.length && !scanning && !plan" #footer>
      <span>已选 {{ formatCount(selectedCount) }} / {{ formatCount(items.length) }} 项</span>
      <div style="display: flex; gap: 8px">
        <button class="f-btn" :disabled="busy" @click="selectAll">全选/取消</button>
        <button class="f-primary" :disabled="busy || !selectedCount" @click="beginClean">
          {{ preparing ? '正在准备…' : '清理所选' }}
        </button>
      </div>
    </template>
  </MdFeatureShell>
</template>
