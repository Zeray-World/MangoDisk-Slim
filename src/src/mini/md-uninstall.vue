<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';

import type {
  ApplicationLeftoverCandidate,
  ApplicationLeftoverScanResult,
  ApplicationLeftoverSource,
  ApplicationUninstallBatchPlan,
  ApplicationUninstallBatchResult,
  ApplicationUninstallCandidate,
  ApplicationUninstallExecutionProgress,
  ApplicationUninstallScanResult,
} from '@/lib/models/applications/application';
import type { TraversalProgress } from '@/lib/models/presentation/progress';
import { describeFeatureError, featureApi } from '@/mini/features';
import MdFeatureShell from '@/mini/md-feature-shell.vue';
import { formatBytes, formatCount } from '@/mini/presentation';

const emit = defineEmits<{ back: []; busy: [value: boolean] }>();

const LEFTOVER_SOURCE_LABELS: Record<ApplicationLeftoverSource, string> = {
  sandboxContainer: '沙盒容器',
  applicationSupport: '应用数据',
  preferences: '偏好设置',
  logs: '日志',
  savedState: '保存状态',
  webData: '网页数据',
  applicationScripts: '应用脚本',
};

const tab = ref<'uninstall' | 'leftovers'>('uninstall');

const scanningApps = ref(false);
const cancelingCatalog = ref(false);
const catalog = ref<ApplicationUninstallScanResult | null>(null);
const query = ref('');
const selectedApps = ref(new Set<string>());
const progress = ref<TraversalProgress | null>(null);
const preparing = ref(false);
const executing = ref(false);
const plan = ref<ApplicationUninstallBatchPlan | null>(null);
const preview = ref<ApplicationUninstallBatchResult | null>(null);
const execProgress = ref<ApplicationUninstallExecutionProgress | null>(null);
const error = ref('');
const message = ref('');
const confirmArmed = ref(false);
let confirmTimer = 0;

const scanningLeftovers = ref(false);
const leftoverResult = ref<ApplicationLeftoverScanResult | null>(null);
const selectedLeftovers = ref(new Set<string>());
const deletingLeftovers = ref(false);
const leftoverError = ref('');
const leftoverMessage = ref('');
const leftoverConfirm = ref(false);
let leftoverTimer = 0;

const busy = computed(
  () => scanningApps.value || preparing.value || executing.value || scanningLeftovers.value || deletingLeftovers.value
);
watch(busy, value => emit('busy', value));

const candidates = computed<ApplicationUninstallCandidate[]>(() => {
  const keyword = query.value.trim().toLowerCase();
  const list = catalog.value?.candidates ?? [];
  const filtered = keyword
    ? list.filter(candidate =>
        `${candidate.name} ${candidate.publisher ?? ''} ${candidate.version ?? ''}`
          .toLowerCase()
          .includes(keyword)
      )
    : list;
  return [...filtered].sort((left, right) => right.totalBytes - left.totalBytes);
});
const selectedAppCount = computed(() => selectedApps.value.size);
const selectedAppsBytes = computed(() => {
  let total = 0;
  for (const candidate of catalog.value?.candidates ?? []) {
    if (selectedApps.value.has(candidate.applicationId)) total += candidate.defaultSelectedBytes || candidate.totalBytes;
  }
  return total;
});

const leftovers = computed<ApplicationLeftoverCandidate[]>(() => leftoverResult.value?.candidates ?? []);
const selectedLeftoverCount = computed(() => selectedLeftovers.value.size);

function resetConfirm() {
  confirmArmed.value = false;
  if (confirmTimer) window.clearTimeout(confirmTimer);
  confirmTimer = 0;
}

function resetLeftoverConfirm() {
  leftoverConfirm.value = false;
  if (leftoverTimer) window.clearTimeout(leftoverTimer);
  leftoverTimer = 0;
}

function selectableApp(candidate: ApplicationUninstallCandidate): boolean {
  return candidate.capability === 'ready' || candidate.capability === 'applicationRunning';
}

function capabilityLabel(candidate: ApplicationUninstallCandidate): string | null {
  switch (candidate.capability) {
    case 'applicationRunning':
      return '运行中';
    case 'requiresElevation':
      return '需管理员';
    case 'protectedApplication':
      return '受保护';
    case 'viewOnly':
      return '仅查看';
    default:
      return null;
  }
}

function toggleApp(candidate: ApplicationUninstallCandidate) {
  if (!selectableApp(candidate) || busy.value) return;
  const next = new Set(selectedApps.value);
  if (next.has(candidate.applicationId)) next.delete(candidate.applicationId);
  else next.add(candidate.applicationId);
  selectedApps.value = next;
  resetConfirm();
}

function toggleAllApps() {
  const selectable = candidates.value.filter(selectableApp);
  if (selectedApps.value.size >= selectable.length && selectable.length > 0) {
    selectedApps.value = new Set();
  } else {
    selectedApps.value = new Set(selectable.map(candidate => candidate.applicationId));
  }
  resetConfirm();
}

async function scanCatalog() {
  if (busy.value) return;
  error.value = '';
  message.value = '';
  resetConfirm();
  scanningApps.value = true;
  progress.value = null;
  plan.value = null;
  preview.value = null;
  selectedApps.value = new Set();
  try {
    catalog.value = await featureApi.applications.scanUninstallCatalogWithProgress(value => {
      progress.value = value;
    });
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    scanningApps.value = false;
  }
}

async function cancelCatalogScan() {
  if (!scanningApps.value || cancelingCatalog.value) return;
  cancelingCatalog.value = true;
  try {
    await featureApi.applications.cancelCatalogScan();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    cancelingCatalog.value = false;
  }
}

function selectionsForSelectedApps(): Array<{ applicationId: string; componentIds: string[] }> {
  const selected: Array<{ applicationId: string; componentIds: string[] }> = [];
  for (const candidate of catalog.value?.candidates ?? []) {
    if (!selectedApps.value.has(candidate.applicationId)) continue;
    let componentIds = candidate.components
      .filter(component => component.defaultSelected)
      .map(component => component.componentId);
    if (!componentIds.length) componentIds = candidate.components.map(component => component.componentId);
    if (componentIds.length) selected.push({ applicationId: candidate.applicationId, componentIds });
  }
  return selected;
}

async function beginUninstall() {
  if (busy.value || !catalog.value?.catalogRevision || !selectedAppCount.value) return;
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
  preparing.value = true;
  try {
    const revision = catalog.value.catalogRevision;
    const runningIds = (catalog.value.candidates ?? [])
      .filter(candidate => selectedApps.value.has(candidate.applicationId) && candidate.runningProcesses.length > 0)
      .map(candidate => candidate.applicationId);
    if (runningIds.length) {
      try {
        const graceful = await featureApi.applications.closeUninstallApplications(runningIds, 'graceful', revision);
        catalog.value = graceful.catalog;
        if (graceful.closeResult.remainingProcessCount > 0) {
          const forced = await featureApi.applications.closeUninstallApplications(runningIds, 'force', revision);
          catalog.value = forced.catalog;
        }
      } catch {
        // Preparation reports running applications truthfully if closing was not possible.
      }
    }
    const selections = selectionsForSelectedApps();
    if (!selections.length) {
      error.value = '所选应用没有可卸载的组件。';
      return;
    }
    const prepared = await featureApi.applications.prepareBatch(selections, revision);
    plan.value = prepared.plan;
    preview.value = prepared.preview;
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    preparing.value = false;
  }
}

function cancelPreview() {
  plan.value = null;
  preview.value = null;
}

async function confirmUninstall() {
  const current = plan.value;
  if (!current || executing.value) return;
  executing.value = true;
  error.value = '';
  message.value = '';
  execProgress.value = null;
  try {
    const result = await featureApi.applications.executeBatchWithProgress(current, value => {
      execProgress.value = value;
    });
    message.value = `已卸载 ${formatCount(result.affectedApplicationCount)} 个应用，释放约 ${formatBytes(
      result.releasedBytes
    )}${result.failedApplicationCount ? `；${formatCount(result.failedApplicationCount)} 个失败` : ''}。`;
    plan.value = null;
    preview.value = null;
    selectedApps.value = new Set();
    catalog.value = await featureApi.applications.scanUninstallCatalogWithProgress(() => {});
  } catch (failure) {
    error.value = describeFeatureError(failure);
  } finally {
    executing.value = false;
  }
}

async function cancelUninstallExecution() {
  if (!executing.value) return;
  try {
    await featureApi.applications.cancelExecution();
  } catch (failure) {
    error.value = describeFeatureError(failure);
  }
}

async function scanLeftovers() {
  if (busy.value) return;
  leftoverError.value = '';
  leftoverMessage.value = '';
  resetLeftoverConfirm();
  scanningLeftovers.value = true;
  try {
    const result = await featureApi.applications.scanLeftovers();
    leftoverResult.value = result;
    selectedLeftovers.value = new Set(
      result.candidates.filter(candidate => candidate.defaultSelected).map(candidate => candidate.candidateId)
    );
  } catch (failure) {
    leftoverError.value = describeFeatureError(failure);
  } finally {
    scanningLeftovers.value = false;
  }
}

function toggleLeftover(candidate: ApplicationLeftoverCandidate) {
  if (busy.value) return;
  const next = new Set(selectedLeftovers.value);
  if (next.has(candidate.candidateId)) next.delete(candidate.candidateId);
  else next.add(candidate.candidateId);
  selectedLeftovers.value = next;
  resetLeftoverConfirm();
}

function toggleAllLeftovers() {
  if (selectedLeftovers.value.size >= leftovers.value.length && leftovers.value.length > 0) {
    selectedLeftovers.value = new Set();
  } else {
    selectedLeftovers.value = new Set(leftovers.value.map(candidate => candidate.candidateId));
  }
  resetLeftoverConfirm();
}

async function removeLeftovers() {
  if (busy.value || !selectedLeftoverCount.value) return;
  if (!leftoverConfirm.value) {
    leftoverConfirm.value = true;
    leftoverTimer = window.setTimeout(() => {
      leftoverConfirm.value = false;
      leftoverTimer = 0;
    }, 3500);
    return;
  }
  resetLeftoverConfirm();
  leftoverError.value = '';
  leftoverMessage.value = '';
  deletingLeftovers.value = true;
  try {
    const reviewed = leftovers.value
      .filter(candidate => selectedLeftovers.value.has(candidate.candidateId))
      .map(candidate => ({
        candidateId: candidate.candidateId,
        expectedBytes: candidate.bytes,
        expectedFileCount: candidate.fileCount,
        expectedSnapshotFingerprint: candidate.snapshotFingerprint,
      }));
    const result = await featureApi.applications.executeLeftovers(reviewed);
    const cleared = new Set(
      result.actions.filter(action => action.status === 'completed').map(action => action.candidateId)
    );
    if (leftoverResult.value) {
      leftoverResult.value = {
        ...leftoverResult.value,
        candidates: leftoverResult.value.candidates.filter(candidate => !cleared.has(candidate.candidateId)),
      };
    }
    selectedLeftovers.value = new Set();
    leftoverMessage.value = `已清理 ${formatCount(result.affectedItemCount)} 项残留，释放 ${formatBytes(
      result.releasedBytes
    )}${result.failedItemCount ? `；${formatCount(result.failedItemCount)} 项失败` : ''}。`;
  } catch (failure) {
    leftoverError.value = describeFeatureError(failure);
  } finally {
    deletingLeftovers.value = false;
  }
}

onUnmounted(() => {
  if (confirmTimer) window.clearTimeout(confirmTimer);
  if (leftoverTimer) window.clearTimeout(leftoverTimer);
});
</script>

<template>
  <MdFeatureShell
    title="应用卸载与残留清理"
    :subtitle="tab === 'uninstall' ? '卸载应用并清理关联残留' : '清理已卸载应用留下的数据'"
    :busy="busy"
    @back="emit('back')"
  >
    <div class="f-toolbar">
      <button class="f-pill" :class="{ active: tab === 'uninstall' }" :disabled="busy" @click="tab = 'uninstall'">
        应用卸载
      </button>
      <button class="f-pill" :class="{ active: tab === 'leftovers' }" :disabled="busy" @click="tab = 'leftovers'">
        残留清理
      </button>
    </div>

    <template v-if="tab === 'uninstall'">
      <div class="f-toolbar">
        <input
          v-model="query"
          class="f-search"
          type="search"
          placeholder="搜索应用名称 / 发布者"
          :disabled="busy"
        />
        <button class="f-btn" :disabled="busy" @click="scanCatalog">重新扫描已安装应用</button>
        <span v-if="catalog" style="margin-left: auto">
          可卸载 {{ formatCount(catalog.readyCount) }} 个 · 共 {{ formatCount(catalog.candidates.length) }} 个
        </span>
      </div>

      <div v-if="scanningApps" class="f-progress">
        <strong>正在扫描已安装应用…</strong>
        <span>{{ progress?.currentPath || '读取应用清单' }}</span>
        <button class="f-btn" :disabled="cancelingCatalog" @click="cancelCatalogScan">
          {{ cancelingCatalog ? '正在停止…' : '取消扫描' }}
        </button>
      </div>

      <div v-else-if="preview && plan" class="f-progress" style="justify-content: flex-start; padding-top: 14px">
        <strong>确认卸载 {{ formatCount(preview.selectedApplicationCount) }} 个应用</strong>
        <span>
          预计释放约 {{ formatBytes(preview.expectedBytes) }}，包含应用本体与默认勾选的关联数据
        </span>
        <p v-if="error" class="f-msg error">{{ error }}</p>
        <div style="display: flex; gap: 10px">
          <button class="f-btn" :disabled="executing" @click="cancelPreview">取消</button>
          <button class="f-primary" :disabled="executing" @click="confirmUninstall">
            {{ executing ? '正在卸载…' : '确认卸载' }}
          </button>
          <button v-if="executing" class="f-btn" @click="cancelUninstallExecution">停止</button>
        </div>
        <p v-if="executing && execProgress" class="f-note">
          {{ execProgress.completedApplicationCount }}/{{ execProgress.totalApplicationCount }} ·
          已释放 {{ formatBytes(execProgress.releasedBytes) }}
        </p>
      </div>

      <template v-else>
        <p v-if="error" class="f-msg error">{{ error }}</p>
        <p v-if="message" class="f-msg">{{ message }}</p>
        <ul v-if="catalog" class="f-list">
          <li v-for="candidate in candidates" :key="candidate.applicationId" class="f-row">
            <label class="f-check">
              <input
                type="checkbox"
                :checked="selectedApps.has(candidate.applicationId)"
                :disabled="!selectableApp(candidate) || busy"
                @change="toggleApp(candidate)"
              />
              <span class="f-box" aria-hidden="true"></span>
            </label>
            <div class="f-text">
              <span class="f-name">
                {{ candidate.name }}
                <span v-if="candidate.version" class="f-chip warn">{{ candidate.version }}</span>
                <span v-if="capabilityLabel(candidate)" class="f-chip warn">{{ capabilityLabel(candidate) }}</span>
              </span>
              <span class="f-meta">
                {{ candidate.publisher || '未知发布者' }} · 预计 {{ formatBytes(candidate.totalBytes) }}
              </span>
            </div>
            <span class="f-size">{{ formatBytes(candidate.totalBytes) }}</span>
          </li>
          <li v-if="!candidates.length" class="f-empty">没有找到匹配的应用</li>
        </ul>
        <div v-else class="f-empty">
          <div style="display: grid; gap: 10px; justify-items: center">
            <span>扫描已安装的应用，卸载并清理关联残留</span>
            <button class="f-primary" @click="scanCatalog">开始扫描</button>
          </div>
        </div>
        <p v-if="catalog" class="f-note">卸载操作不可恢复；应用正在运行时确认后会先尝试关闭它。</p>
      </template>
    </template>

    <template v-else>
      <div class="f-toolbar">
        <button class="f-btn" :disabled="busy" @click="scanLeftovers">扫描卸载残留</button>
        <span v-if="leftoverResult" style="margin-left: auto">
          {{ formatCount(leftoverResult.candidates.length) }} 项 · {{ formatBytes(leftoverResult.totalBytes) }}
        </span>
      </div>
      <p v-if="leftoverError" class="f-msg error">{{ leftoverError }}</p>
      <p v-if="leftoverMessage" class="f-msg">{{ leftoverMessage }}</p>
      <div v-if="scanningLeftovers" class="f-progress">
        <strong>正在扫描卸载残留…</strong>
      </div>
      <template v-else>
        <ul v-if="leftovers.length" class="f-list">
          <li v-for="candidate in leftovers" :key="candidate.candidateId" class="f-row">
            <label class="f-check">
              <input
                type="checkbox"
                :checked="selectedLeftovers.has(candidate.candidateId)"
                :disabled="busy"
                @change="toggleLeftover(candidate)"
              />
              <span class="f-box" aria-hidden="true"></span>
            </label>
            <div class="f-text">
              <span class="f-name">
                {{ candidate.applicationName }}
                <span class="f-chip warn">{{ LEFTOVER_SOURCE_LABELS[candidate.source] ?? candidate.source }}</span>
              </span>
              <span class="f-meta" :title="candidate.path">{{ candidate.path }}</span>
            </div>
            <span class="f-size">{{ formatBytes(candidate.bytes) }}</span>
          </li>
        </ul>
        <div v-else-if="leftoverResult" class="f-empty">没有发现卸载残留</div>
        <div v-else class="f-empty">
          <div style="display: grid; gap: 10px; justify-items: center">
            <span>找出应用卸载后留下的配置、缓存与日志</span>
            <button class="f-primary" @click="scanLeftovers">开始扫描</button>
          </div>
        </div>
      </template>
    </template>

    <template #footer>
      <template v-if="tab === 'uninstall' && catalog && candidates.length && !scanningApps && !plan">
        <span>已选 {{ formatCount(selectedAppCount) }} 个应用 · 约 {{ formatBytes(selectedAppsBytes) }}</span>
        <div style="display: flex; gap: 8px">
          <button class="f-btn" :disabled="busy" @click="toggleAllApps">全选/取消</button>
          <button
            class="f-primary"
            :class="{ 'f-danger armed': confirmArmed }"
            :disabled="busy || !selectedAppCount || !catalog?.catalogRevision"
            @click="beginUninstall"
          >
            {{ preparing ? '正在准备…' : confirmArmed ? '再点一次确认卸载' : '卸载所选应用' }}
          </button>
        </div>
      </template>
      <template v-else-if="tab === 'leftovers' && leftovers.length && !scanningLeftovers">
        <span>已选 {{ formatCount(selectedLeftoverCount) }} 项</span>
        <div style="display: flex; gap: 8px">
          <button class="f-btn" :disabled="busy" @click="toggleAllLeftovers">全选/取消</button>
          <button
            class="f-primary"
            :class="{ 'f-danger armed': leftoverConfirm }"
            :disabled="busy || !selectedLeftoverCount"
            @click="removeLeftovers"
          >
            {{ deletingLeftovers ? '正在清理…' : leftoverConfirm ? '再点一次确认永久删除' : '永久删除所选残留' }}
          </button>
        </div>
      </template>
    </template>
  </MdFeatureShell>
</template>
