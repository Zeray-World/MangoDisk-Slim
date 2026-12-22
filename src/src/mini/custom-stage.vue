<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import {
  BUNDLED_ICONS,
  DEFAULT_ICON_SRC,
  MAX_CUSTOM_ROOTS,
  MAX_CUSTOM_RULES,
  MAX_NAME_LENGTH,
  bundledIconSrc,
  checkRoot,
  createRule,
  pickFolder,
  pickIconFile,
  readIcon,
  recordProblems,
  saveCustomCleanup,
  type BuiltinRuleEntry,
  type CustomCleanupDocument,
  type CustomIconKind,
  type CustomRuleRecord,
} from '@/mini/custom-rules';

const props = defineProps<{
  rules: CustomRuleRecord[];
  disabledBuiltinIds: string[];
  catalog: BuiltinRuleEntry[];
  fileIcons: ReadonlyMap<string, string>;
  busy: boolean;
}>();

const emit = defineEmits<{
  close: [];
  saved: [document: CustomCleanupDocument, icons: Map<string, string>];
}>();

type Tab = 'custom' | 'builtin';

const tab = ref<Tab>('custom');
const draft = ref<CustomRuleRecord[]>(clone(props.rules));
const disabledBuiltin = ref<Set<string>>(new Set(props.disabledBuiltinIds));
const selectedId = ref<string>(draft.value[0]?.id ?? '');
const search = ref('');
const message = ref('');
const failure = ref('');
const saving = ref(false);
const confirmingDelete = ref(false);
const pathInput = ref('');
const pathError = ref('');
const iconPreview = ref<Record<string, string>>({});

function clone(rules: CustomRuleRecord[]): CustomRuleRecord[] {
  return rules.map(rule => ({
    ...rule,
    roots: [...rule.roots],
    icon: { ...rule.icon },
    namePatterns: [...rule.namePatterns],
    extensions: [...rule.extensions],
    excludedNames: [...rule.excludedNames],
    excludedSubdirectories: [...rule.excludedSubdirectories],
    modifiedTime: { ...rule.modifiedTime },
  }));
}

const selected = computed(() => draft.value.find(rule => rule.id === selectedId.value) ?? null);
const problems = computed(() => (selected.value ? recordProblems(selected.value) : []));

/** A brand-new empty card is not an error; it is simply dropped on save. */
function meaningful(rule: CustomRuleRecord): boolean {
  return Boolean(rule.name.trim() || rule.roots.length);
}

const filled = computed(() => draft.value.filter(meaningful));
const canSave = computed(
  () =>
    filled.value.every(rule => recordProblems(rule).length === 0) &&
    filled.value.length <= MAX_CUSTOM_RULES
);

/** Built-in rows: the last scan catalog plus anything already disabled. */
const builtinRows = computed<BuiltinRuleEntry[]>(() => {
  const rows = new Map<string, BuiltinRuleEntry>();
  for (const entry of props.catalog) rows.set(entry.id, entry);
  for (const id of disabledBuiltin.value) {
    if (!rows.has(id)) rows.set(id, { id, name: id, group: '' });
  }
  const query = search.value.trim().toLowerCase();
  return [...rows.values()]
    .filter(row => !query || row.name.toLowerCase().includes(query) || row.id.toLowerCase().includes(query))
    .sort((left, right) => left.name.localeCompare(right.name, 'zh-CN'));
});

const disabledCount = computed(() => disabledBuiltin.value.size);

function selectRule(id: string): void {
  selectedId.value = id;
  confirmingDelete.value = false;
  pathInput.value = '';
  pathError.value = '';
  message.value = '';
}

function addRule(): void {
  if (draft.value.length >= MAX_CUSTOM_RULES) {
    failure.value = `最多只能保存 ${MAX_CUSTOM_RULES} 条自定义清理项`;
    return;
  }
  const rule = createRule();
  draft.value = [...draft.value, rule];
  tab.value = 'custom';
  selectRule(rule.id);
  message.value = '已新增，填好名称和路径后点保存';
}

/** First click disables, a second click removes the rule for good. */
function removeOrDisable(): void {
  const rule = selected.value;
  if (!rule) return;
  if (rule.enabled) {
    rule.enabled = false;
    confirmingDelete.value = false;
    message.value = '已禁用：不参与扫描和清理。再点一次「删除」才会彻底移除';
    return;
  }
  if (!confirmingDelete.value) {
    confirmingDelete.value = true;
    window.setTimeout(() => (confirmingDelete.value = false), 3000);
    return;
  }
  const index = draft.value.findIndex(item => item.id === rule.id);
  draft.value = draft.value.filter(item => item.id !== rule.id);
  selectedId.value = (draft.value[Math.max(0, index - 1)] ?? draft.value[0])?.id ?? '';
  confirmingDelete.value = false;
  message.value = '已彻底删除，记得点保存';
}

function toggleEnabled(): void {
  const rule = selected.value;
  if (!rule) return;
  rule.enabled = !rule.enabled;
  message.value = rule.enabled ? '已启用，保存后生效' : '已禁用，保存后不再参与扫描';
}

function toggleBuiltin(id: string): void {
  const next = new Set(disabledBuiltin.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  disabledBuiltin.value = next;
  message.value = '内置项只能禁用／启用，保存后生效';
}

function setName(value: string): void {
  if (selected.value) selected.value.name = value.slice(0, MAX_NAME_LENGTH);
}

function addRoot(path: string): void {
  const rule = selected.value;
  if (!rule) return;
  const trimmed = path.trim();
  pathError.value = '';
  if (!trimmed) {
    pathError.value = '请先填写或选择文件夹';
    return;
  }
  if (rule.roots.some(root => root.toLowerCase() === trimmed.toLowerCase())) {
    pathError.value = '这个路径已经在列表里了';
    return;
  }
  if (rule.roots.length >= MAX_CUSTOM_ROOTS) {
    pathError.value = `最多只能添加 ${MAX_CUSTOM_ROOTS} 个路径`;
    return;
  }
  rule.roots = [...rule.roots, trimmed];
  pathInput.value = '';
}

async function chooseFolder(): Promise<void> {
  const folder = await pickFolder();
  if (!folder) return;
  pathError.value = '';
  const problem = await checkRoot(folder);
  if (problem) {
    pathError.value = problem;
    return;
  }
  addRoot(folder);
}

async function submitPath(): Promise<void> {
  const trimmed = pathInput.value.trim();
  if (!trimmed) {
    pathError.value = '请先填写或选择文件夹';
    return;
  }
  pathError.value = '';
  const problem = await checkRoot(trimmed);
  if (problem) {
    pathError.value = problem;
    return;
  }
  addRoot(trimmed);
}

function removeRoot(index: number): void {
  if (!selected.value) return;
  selected.value.roots = selected.value.roots.filter((_, position) => position !== index);
  message.value = '已移除路径，记得点保存';
}

function parseList(value: string): string[] {
  return value
    .split(/[,，;；\n]/)
    .map(item => item.trim())
    .filter(Boolean);
}

function setListField(field: 'namePatterns' | 'extensions' | 'excludedNames' | 'excludedSubdirectories', value: string): void {
  if (selected.value) selected.value[field] = parseList(value);
}

function setAgeMode(mode: string): void {
  const rule = selected.value;
  if (!rule) return;
  if (mode === 'any') rule.modifiedTime = { mode: 'any' };
  else if (mode === 'newerThan') {
    const days = rule.modifiedTime.mode === 'any' ? 7 : rule.modifiedTime.days;
    rule.modifiedTime = { mode: 'newerThan', days };
  } else {
    const days = rule.modifiedTime.mode === 'any' ? 30 : rule.modifiedTime.days;
    rule.modifiedTime = { mode: 'olderThan', days };
  }
}

function setAgeDays(value: string): void {
  const rule = selected.value;
  if (!rule || rule.modifiedTime.mode === 'any') return;
  const parsed = Number.parseInt(value, 10);
  rule.modifiedTime = { mode: rule.modifiedTime.mode, days: Number.isFinite(parsed) ? parsed : 0 };
}

function sizeMb(bytes: number | null): string {
  return bytes == null ? '' : String(Math.round((bytes / (1024 * 1024)) * 100) / 100);
}

function setSizeField(field: 'minimumBytes' | 'maximumBytes', value: string): void {
  const rule = selected.value;
  if (!rule) return;
  const trimmed = value.trim();
  if (!trimmed) {
    rule[field] = null;
    return;
  }
  const parsed = Number.parseFloat(trimmed);
  rule[field] = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 1024 * 1024) : null;
}

function setIconKind(kind: CustomIconKind): void {
  const rule = selected.value;
  if (!rule) return;
  // Keep a value only inside its own mode; a bundled id is not a file path.
  const reusable = rule.icon.kind === kind ? rule.icon.value ?? null : null;
  if (kind === 'default') {
    rule.icon = { kind, value: null };
    return;
  }
  if (kind === 'bundled') {
    rule.icon = { kind, value: reusable ?? BUNDLED_ICONS[0]?.id ?? null };
    return;
  }
  rule.icon = { kind, value: reusable };
  if (reusable) void refreshFileIcon(rule);
}

function chooseBundled(id: string): void {
  if (!selected.value) return;
  selected.value.icon = { kind: 'bundled', value: id };
}

async function chooseIcon(): Promise<void> {
  const rule = selected.value;
  if (!rule) return;
  const file = await pickIconFile();
  if (!file) return;
  const dataUrl = await readIcon(file);
  if (!dataUrl) {
    failure.value = '读取图标失败：只支持 ico / png / jpg，且不超过 256 KB';
    return;
  }
  rule.icon = { kind: 'file', value: file };
  iconPreview.value = { ...iconPreview.value, [rule.id]: dataUrl };
}

async function refreshFileIcon(rule: CustomRuleRecord): Promise<void> {
  if (!rule.icon.value) return;
  const dataUrl = await readIcon(rule.icon.value);
  if (dataUrl) iconPreview.value = { ...iconPreview.value, [rule.id]: dataUrl };
}

function previewFor(rule: CustomRuleRecord | null): string {
  if (!rule) return DEFAULT_ICON_SRC;
  if (rule.icon.kind === 'bundled') return bundledIconSrc(rule.icon.value);
  if (rule.icon.kind === 'file') {
    return iconPreview.value[rule.id] ?? props.fileIcons.get(rule.id) ?? DEFAULT_ICON_SRC;
  }
  return DEFAULT_ICON_SRC;
}

const activePreview = computed(() => previewFor(selected.value));

async function save(): Promise<void> {
  if (saving.value) return;
  const rules = clone(filled.value);
  const invalid = rules.find(rule => recordProblems(rule).length > 0);
  if (invalid) {
    tab.value = 'custom';
    selectedId.value = invalid.id;
    failure.value = `「${invalid.name.trim() || '未命名'}」还差：${recordProblems(invalid).join('、')}`;
    return;
  }
  saving.value = true;
  failure.value = '';
  try {
    const document: CustomCleanupDocument = {
      schemaVersion: 2,
      rules,
      disabledBuiltinIds: [...disabledBuiltin.value],
      // The catalog is owned by App; keep whatever it already remembered.
      builtinCatalog: props.catalog,
    };
    await saveCustomCleanup(document);
    const icons = new Map<string, string>();
    for (const rule of rules) {
      if (rule.icon.kind === 'file') {
        const dataUrl = iconPreview.value[rule.id] ?? (await readIcon(rule.icon.value ?? ''));
        if (dataUrl) icons.set(rule.id, dataUrl);
      }
    }
    emit('saved', document, icons);
  } catch (error) {
    failure.value = typeof error === 'string' ? error : '保存失败，请重试';
  } finally {
    saving.value = false;
  }
}

onMounted(() => {
  for (const rule of draft.value) {
    if (rule.icon.kind === 'file') void refreshFileIcon(rule);
  }
});
</script>

<template>
  <div class="editor">
    <aside class="panel">
      <div class="tabs">
        <button class="tab" :class="{ on: tab === 'custom' }" @click="tab = 'custom'">
          自定义
          <span v-if="draft.length" class="count">{{ draft.length }}</span>
        </button>
        <button class="tab" :class="{ on: tab === 'builtin' }" @click="tab = 'builtin'">
          内置
          <span v-if="disabledCount" class="count">{{ disabledCount }}</span>
        </button>
      </div>

      <template v-if="tab === 'custom'">
        <button class="add" :disabled="draft.length >= MAX_CUSTOM_RULES" @click="addRule">+ 新增清理项</button>
        <ul class="rule-list">
          <li
            v-for="rule in draft"
            :key="rule.id"
            class="rule-item"
            :class="{ active: rule.id === selectedId, off: !rule.enabled }"
            @click="selectRule(rule.id)"
          >
            <img class="rule-icon" :src="previewFor(rule)" alt="" />
            <span class="rule-text">
              <span class="rule-name">{{ rule.name.trim() || '未命名' }}</span>
              <span class="rule-meta">
                {{ rule.roots.length }} 个路径<template v-if="rule.requiresAdmin"> · 需管理员</template>
                <template v-if="!rule.enabled"> · 已禁用</template>
              </span>
            </span>
          </li>
          <li v-if="!draft.length" class="empty">还没有自定义项，点「+ 新增清理项」开始</li>
        </ul>
        <p class="panel-tip">最多 {{ MAX_CUSTOM_RULES }} 条，每条最多 {{ MAX_CUSTOM_ROOTS }} 个路径</p>
      </template>

      <template v-else>
        <input v-model="search" class="search" placeholder="搜索内置清理项" />
        <ul class="rule-list">
          <li
            v-for="row in builtinRows"
            :key="row.id"
            class="rule-item builtin"
            :class="{ off: disabledBuiltin.has(row.id) }"
          >
            <span class="rule-text">
              <span class="rule-name">{{ row.name }}</span>
              <span class="rule-meta">{{ row.group || '内置规则' }}</span>
            </span>
            <button class="toggle" @click="toggleBuiltin(row.id)">
              {{ disabledBuiltin.has(row.id) ? '启用' : '禁用' }}
            </button>
          </li>
          <li v-if="!builtinRows.length" class="empty">
            还没有内置清单。先回主界面扫描一次，这里会列出这台机器上的全部内置清理项。
          </li>
        </ul>
        <p class="panel-tip">内置项不能删除，只能禁用；禁用后不再出现在扫描结果里</p>
      </template>
    </aside>

    <section class="form">
      <template v-if="tab === 'custom'">
        <template v-if="selected">
          <label class="field">
            <span class="label">名称</span>
            <input
              class="input"
              :value="selected.name"
              :maxlength="MAX_NAME_LENGTH"
              placeholder="例如：XXX 缓存垃圾"
              @input="setName(($event.target as HTMLInputElement).value)"
            />
            <span class="counter">{{ selected.name.length }}/{{ MAX_NAME_LENGTH }}</span>
          </label>

          <div class="field">
            <div class="label-row">
              <span class="label">路径</span>
              <span class="hint">{{ selected.roots.length }}/{{ MAX_CUSTOM_ROOTS }}</span>
            </div>
            <ul class="paths">
              <li v-for="(root, index) in selected.roots" :key="root" class="path-row">
                <span class="path-text" :title="root">{{ root }}</span>
                <button class="ghost" title="移除" @click="removeRoot(index)">✕</button>
              </li>
              <li v-if="!selected.roots.length" class="path-empty">还没有路径，先选一个文件夹</li>
            </ul>
            <div class="path-add">
              <button class="secondary" :disabled="selected.roots.length >= MAX_CUSTOM_ROOTS" @click="chooseFolder">
                选择文件夹…
              </button>
              <input
                v-model="pathInput"
                class="input path-input"
                placeholder="或粘贴完整路径后回车"
                :disabled="selected.roots.length >= MAX_CUSTOM_ROOTS"
                @keydown.enter.prevent="submitPath"
              />
              <button class="secondary" :disabled="selected.roots.length >= MAX_CUSTOM_ROOTS" @click="submitPath">
                添加
              </button>
            </div>
            <p v-if="pathError" class="error">{{ pathError }}</p>
            <p class="hint">
              可以是缓存目录、游戏目录、项目临时目录；不能是盘符根、Windows、Program Files 以及桌面/文档/下载/图片/视频。
            </p>
          </div>

          <div class="field">
            <span class="label">匹配条件（只清理同时满足以下条件的文件）</span>
            <div class="filter-grid">
              <label class="filter-cell">
                <span class="hint">文件名匹配（逗号分隔，支持 * 和 ?）</span>
                <input
                  class="input"
                  :value="selected.namePatterns.join(', ')"
                  placeholder="*.tmp, *.log"
                  @input="setListField('namePatterns', ($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">文件扩展名（可选，逗号分隔）</span>
                <input
                  class="input"
                  :value="selected.extensions.join(', ')"
                  placeholder="tmp, log"
                  @input="setListField('extensions', ($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">修改时间</span>
                <select class="input" :value="selected.modifiedTime.mode" @change="setAgeMode(($event.target as HTMLSelectElement).value)">
                  <option value="any">不限</option>
                  <option value="olderThan">只清理早于 N 天的文件</option>
                  <option value="newerThan">只清理最近 N 天内的文件</option>
                </select>
              </label>
              <label v-if="selected.modifiedTime.mode !== 'any'" class="filter-cell">
                <span class="hint">N 天（保留最近 {{ selected.modifiedTime.days }} 天）</span>
                <input
                  class="input"
                  type="number"
                  min="1"
                  max="3650"
                  :value="selected.modifiedTime.days"
                  @input="setAgeDays(($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">排除文件名（逗号分隔）</span>
                <input
                  class="input"
                  :value="selected.excludedNames.join(', ')"
                  placeholder="~$*"
                  @input="setListField('excludedNames', ($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">排除子目录名（逗号分隔）</span>
                <input
                  class="input"
                  :value="selected.excludedSubdirectories.join(', ')"
                  placeholder=".git, node_modules"
                  @input="setListField('excludedSubdirectories', ($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">最小文件大小（MB，留空不限）</span>
                <input
                  class="input"
                  type="number"
                  min="0"
                  step="0.1"
                  :value="sizeMb(selected.minimumBytes)"
                  placeholder="不限"
                  @input="setSizeField('minimumBytes', ($event.target as HTMLInputElement).value)"
                />
              </label>
              <label class="filter-cell">
                <span class="hint">最大文件大小（MB，留空不限）</span>
                <input
                  class="input"
                  type="number"
                  min="0"
                  step="0.1"
                  :value="sizeMb(selected.maximumBytes)"
                  placeholder="不限"
                  @input="setSizeField('maximumBytes', ($event.target as HTMLInputElement).value)"
                />
              </label>
            </div>
            <label class="toggle-row inline">
              <input
                type="checkbox"
                :checked="selected.recursive"
                @change="selected.recursive = ($event.target as HTMLInputElement).checked"
              />
              <span class="toggle-box" aria-hidden="true"></span>
              <span class="toggle-text">
                扫描子目录
                <span class="hint">不勾选时只看所选文件夹的第一层文件；自动跳过符号链接和目录联接</span>
              </span>
            </label>
            <label class="toggle-row inline">
              <input
                type="checkbox"
                :checked="selected.removeEmptyDirectories"
                @change="selected.removeEmptyDirectories = ($event.target as HTMLInputElement).checked"
              />
              <span class="toggle-box" aria-hidden="true"></span>
              <span class="toggle-text">
                清理空目录
                <span class="hint">只删除因为这次清理而变空的子目录（包含原本就空的子目录）</span>
              </span>
            </label>
            <p class="hint">
              影响范围：只删除所选文件夹内同时满足以上条件的文件，不会清空整个目录；自定义清理属于深度清理项，不会自动勾选，执行前会再次确认。
            </p>
          </div>

          <label class="toggle-row">
            <input
              type="checkbox"
              :checked="selected.requiresAdmin"
              @change="selected.requiresAdmin = ($event.target as HTMLInputElement).checked"
            />
            <span class="toggle-box" aria-hidden="true"></span>
            <span class="toggle-text">
              清理这里需要管理员权限
              <span class="hint">勾选后，未提权时这一项会显示「需管理员」并禁止勾选</span>
            </span>
          </label>

          <div class="field">
            <span class="label">图标</span>
            <div class="icon-row">
              <img class="icon-big" :src="activePreview" alt="" />
              <div class="icon-modes">
                <button class="chip" :class="{ on: selected.icon.kind === 'default' }" @click="setIconKind('default')">
                  默认
                </button>
                <button class="chip" :class="{ on: selected.icon.kind === 'bundled' }" @click="setIconKind('bundled')">
                  程序自带
                </button>
                <button class="chip" :class="{ on: selected.icon.kind === 'file' }" @click="setIconKind('file')">
                  自己选 ICO
                </button>
              </div>
              <button v-if="selected.icon.kind === 'file'" class="secondary" @click="chooseIcon">
                {{ selected.icon.value ? '重新选择…' : '选择图标文件…' }}
              </button>
            </div>
            <div v-if="selected.icon.kind === 'bundled'" class="icon-grid">
              <button
                v-for="icon in BUNDLED_ICONS"
                :key="icon.id"
                class="icon-option"
                :class="{ on: selected.icon.value === icon.id }"
                :title="icon.label"
                @click="chooseBundled(icon.id)"
              >
                <img :src="bundledIconSrc(icon.id)" alt="" />
              </button>
            </div>
            <p v-if="selected.icon.kind === 'file'" class="hint path-hint">
              {{ selected.icon.value || '支持 ico / png / jpg，最大 256 KB' }}
            </p>
          </div>
        </template>
        <p v-else class="empty-form">左侧还没有可编辑的清理项</p>
      </template>

      <template v-else>
        <div class="builtin-info">
          <h3>内置清理项</h3>
          <p>
            这些是程序自带的清理规则，<strong>不能彻底删除</strong>。禁用之后它们不会出现在扫描结果里，也不会被清理；
            想恢复就再点「启用」。
          </p>
          <p v-if="!catalog.length" class="error">
            还没有内置清单：回主界面点一次「立即扫描」，再打开这里就能看到全部内置项。
          </p>
          <p class="hint">已禁用 {{ disabledCount }} 项</p>
        </div>
      </template>

      <footer class="footer">
        <div class="status">
          <span v-if="failure" class="error">{{ failure }}</span>
          <span v-else-if="problems.length" class="hint">{{ problems.join('、') }}</span>
          <span v-else-if="message" class="ok">{{ message }}</span>
          <span v-else class="hint">保存后，扫描时会按这里的启用状态执行</span>
        </div>
        <div class="actions">
          <template v-if="tab === 'custom' && selected">
            <button class="ghost" :disabled="saving" @click="toggleEnabled">
              {{ selected.enabled ? '禁用' : '启用' }}
            </button>
            <button class="ghost danger" :disabled="saving" @click="removeOrDisable">
              {{ selected.enabled ? '删除' : confirmingDelete ? '再点一次彻底删除' : '彻底删除' }}
            </button>
          </template>
          <button class="secondary" :disabled="saving" @click="emit('close')">取消</button>
          <button class="primary" :disabled="!canSave || saving" @click="save">
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
}

.panel {
  display: flex;
  flex: 0 0 232px;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-right: 1px solid var(--border);
  background: var(--bg-soft);
}

.tabs {
  display: flex;
  gap: 4px;
}

.tab {
  flex: 1 1 0;
  padding: 5px 8px;
  border-radius: 6px;
  color: var(--text-soft);
  font-size: 12px;
  font-weight: 550;
}

.tab.on {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--border-strong);
  color: var(--text);
}

.count {
  margin-left: 4px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 10px;
  font-weight: 600;
}

.add {
  padding: 5px 8px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 11.5px;
  font-weight: 600;
}

.add:disabled {
  opacity: 0.5;
}

.filter-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 8px;
}

.filter-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.toggle-row.inline {
  margin-top: 6px;
}

.search {
  padding: 5px 8px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 11.5px;
}

.rule-list {
  flex: 1 1 auto;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 7px;
  border-radius: 7px;
  cursor: pointer;
}

.rule-item:hover {
  background: var(--surface);
}

.rule-item.active {
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--border-strong);
}

.rule-item.off {
  opacity: 0.5;
}

.rule-item.builtin {
  cursor: default;
}

.rule-icon {
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  border-radius: 5px;
}

.rule-text {
  display: grid;
  flex: 1 1 auto;
  min-width: 0;
  gap: 1px;
}

.rule-name {
  overflow: hidden;
  font-size: 12px;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rule-meta {
  color: var(--text-faint);
  font-size: 10.5px;
}

.toggle {
  flex: 0 0 auto;
  padding: 2px 7px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  color: var(--text-soft);
  font-size: 10.5px;
}

.toggle:hover {
  background: var(--surface);
  color: var(--text);
}

.empty,
.path-empty,
.empty-form {
  padding: 14px 8px;
  color: var(--text-faint);
  font-size: 11.5px;
  text-align: center;
}

.panel-tip {
  margin: 0;
  color: var(--text-faint);
  font-size: 10.5px;
  line-height: 1.5;
}

.form {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 11px;
  min-width: 0;
  padding: 12px 14px 10px;
  overflow-y: auto;
}

.field {
  display: grid;
  gap: 6px;
}

.label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-soft);
}

.label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.input {
  width: 100%;
  padding: 6px 9px;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 12.5px;
}

.input:focus {
  outline: none;
  border-color: var(--accent);
}

.counter {
  justify-self: end;
  color: var(--text-faint);
  font-size: 10.5px;
}

.paths {
  display: grid;
  gap: 3px;
  max-height: 148px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.path-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px 4px 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-muted);
}

.path-text {
  flex: 1 1 auto;
  overflow: hidden;
  color: var(--text-soft);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
  direction: rtl;
  text-align: left;
}

.ghost {
  padding: 1px 5px;
  border-radius: 5px;
  color: var(--text-faint);
  font-size: 11.5px;
}

.ghost:hover {
  background: var(--surface);
  color: var(--text);
}

.ghost.danger:hover {
  background: #e5484d;
  color: #fff;
}

.path-add {
  display: flex;
  gap: 6px;
}

.path-input {
  flex: 1 1 auto;
  min-width: 0;
}

.secondary {
  flex: 0 0 auto;
  padding: 5px 10px;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  color: var(--text-soft);
  font-size: 11.5px;
  white-space: nowrap;
}

.secondary:hover:not(:disabled) {
  background: var(--surface);
  color: var(--text);
}

.hint {
  margin: 0;
  color: var(--text-faint);
  font-size: 10.5px;
  line-height: 1.5;
}

.error {
  margin: 0;
  color: var(--danger);
  font-size: 11px;
  line-height: 1.5;
}

.ok {
  color: var(--ok);
  font-size: 11px;
}

.toggle-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}

.toggle-row input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.toggle-box {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  margin-top: 1px;
  border: 1.5px solid var(--border-strong);
  border-radius: 4px;
  background: var(--surface);
}

.toggle-row input:checked + .toggle-box {
  border-color: var(--accent);
  background: var(--accent);
}

.toggle-row input:checked + .toggle-box::after {
  display: block;
  width: 7px;
  height: 4px;
  margin: -1px auto 0;
  border-bottom: 2px solid #fff;
  border-left: 2px solid #fff;
  content: '';
  transform: rotate(-45deg);
}

.toggle-text {
  display: grid;
  gap: 2px;
  font-size: 12px;
}

.icon-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-big {
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  border-radius: 9px;
}

.icon-modes {
  display: flex;
  gap: 6px;
}

.chip {
  padding: 4px 9px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-soft);
  font-size: 11.5px;
}

.chip.on {
  border-color: transparent;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-weight: 600;
}

.icon-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.icon-option {
  padding: 2px;
  border: 1px solid transparent;
  border-radius: 8px;
  line-height: 0;
}

.icon-option img {
  width: 26px;
  height: 26px;
  border-radius: 6px;
}

.icon-option.on {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.path-hint {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  direction: rtl;
  text-align: left;
}

.builtin-info {
  display: grid;
  gap: 10px;
  max-width: 460px;
}

.builtin-info h3 {
  margin: 0;
  font-size: 13px;
}

.builtin-info p {
  margin: 0;
  color: var(--text-soft);
  font-size: 12px;
  line-height: 1.7;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}

.status {
  min-width: 0;
}

.actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
}

.primary {
  padding: 6px 16px;
  border-radius: 8px;
  background: var(--accent);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
}

.primary:hover:not(:disabled) {
  background: var(--accent-strong);
}
</style>
