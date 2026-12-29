<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';

import type { CloseAppItem } from '@/mini/close-apps';
import { formatBytes, formatCount } from '@/mini/presentation';

const props = defineProps<{
  items: CloseAppItem[];
  busy: boolean;
  force: boolean;
}>();

const emit = defineEmits<{
  confirm: [ruleIds: string[]];
  cancel: [];
}>();

const dialog = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;

const checked = ref(new Set(props.force ? [] : props.items.map(item => item.key)));

const allChecked = computed(() => props.items.length > 0 && checked.value.size === props.items.length);
const selectedItems = computed(() => props.items.filter(item => checked.value.has(item.key)));
const skippedRuleCount = computed(() =>
  props.items
    .filter(item => !checked.value.has(item.key))
    .reduce((total, item) => total + item.ruleIds.length, 0)
);

function toggle(key: string): void {
  if (props.busy) return;
  const next = new Set(checked.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  checked.value = next;
}

function toggleAll(): void {
  if (props.busy) return;
  checked.value = allChecked.value ? new Set<string>() : new Set(props.items.map(item => item.key));
}

function confirm(): void {
  if (props.busy) return;
  emit('confirm', selectedItems.value.flatMap(item => item.ruleIds));
}

function cancel(): void {
  if (props.busy) return;
  emit('cancel');
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancel();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusables = Array.from(
    dialog.value?.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled])') ?? []
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const activeIndex = focusables.indexOf(document.activeElement as HTMLElement);
  if (event.shiftKey) {
    if (activeIndex <= 0) {
      event.preventDefault();
      last.focus();
    }
  } else if (activeIndex === -1 || activeIndex === focusables.length - 1) {
    event.preventDefault();
    first.focus();
  }
}

onMounted(async () => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  await nextTick();
  dialog.value?.focus();
});

onUnmounted(() => {
  previousFocus?.focus();
});
</script>

<template>
  <div class="close-backdrop" @keydown="onKeydown">
    <section
      ref="dialog"
      class="close-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="close-apps-title"
      tabindex="-1"
    >
      <header class="close-head">
        <div class="head-text">
          <h2 id="close-apps-title" class="title" :class="{ danger: force }">{{ force ? '应用仍在运行' : '选择要关闭的应用' }}</h2>
          <p class="subtitle">
            {{ force ? '强制结束可能丢失未保存的工作。建议跳过。如确需结束，请逐项勾选。' : '请先保存工作。只请求正常退出，未勾选的应用和相关清理项将跳过。' }}
          </p>
        </div>
        <button v-if="!force" type="button" class="link" :disabled="busy" @click="toggleAll">
          {{ allChecked ? '全部不选' : '全选' }}
        </button>
      </header>

      <ul class="items">
        <li v-for="item in items" :key="item.key">
          <label class="item" :class="{ checked: checked.has(item.key), disabled: busy }">
            <input
              type="checkbox"
              :checked="checked.has(item.key)"
              :disabled="busy"
              @change="toggle(item.key)"
            />
            <span class="box" aria-hidden="true"></span>
            <span class="item-text">
              <span class="item-name">{{ item.name }}</span>
              <span v-if="item.processes.length" class="item-processes">
                进程：{{ item.processes.join('、') }}
              </span>
              <span class="item-rules">
                关联 {{ item.ruleIds.length }} 个清理项
                <template v-if="item.ruleNames.length === 1">：{{ item.ruleNames[0] }}</template>
              </span>
            </span>
            <span class="item-bytes">{{ formatBytes(item.bytes) }}</span>
          </label>
        </li>
      </ul>

      <footer class="close-foot">
        <p class="summary">
          已勾选 {{ checked.size }} / {{ items.length }}
          <template v-if="skippedRuleCount > 0"> · 跳过 {{ formatCount(skippedRuleCount) }} 个清理项</template>
        </p>
        <div class="actions">
          <button type="button" class="btn ghost" :disabled="busy" @click="cancel">取消</button>
          <button type="button" class="btn primary" :class="{ dangerButton: force && checked.size }" :disabled="busy" @click="confirm">
            {{ busy ? '正在关闭所选应用…' : checked.size ? (force ? '强制结束所选并清理' : '关闭所选并清理') : '跳过这些应用并清理其余' }}
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.close-backdrop {
  position: absolute;
  inset: 0;
  z-index: 24;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgb(47 36 29 / 34%);
  backdrop-filter: blur(4px);
}

.close-card {
  display: flex;
  flex-direction: column;
  width: min(460px, 100%);
  max-height: min(520px, 100%);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 18px 44px rgb(47 36 29 / 26%);
  color: var(--text);
  outline: none;
}

.close-head {
  display: flex;
  flex: 0 0 auto;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 10px;
}

.head-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.title {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.35;
}

.subtitle {
  margin: 0;
  color: var(--text-soft);
  font-size: 11.5px;
  line-height: 1.5;
}

.link {
  flex: 0 0 auto;
  padding: 2px 0;
  color: var(--accent-strong);
  font-size: 11.5px;
}

.link:disabled {
  opacity: 0.5;
}

.items {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  margin: 0;
  padding: 0 12px 4px;
  overflow-y: auto;
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 10px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface-muted);
  cursor: pointer;
}

.item.checked {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.item.disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.box {
  position: relative;
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--border-strong);
  border-radius: 4px;
  background: var(--surface);
}

.item.checked .box {
  border-color: var(--accent);
  background: var(--accent);
}

.item.checked .box::after {
  position: absolute;
  top: 1px;
  left: 4px;
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 1.8px 1.8px 0;
  content: '';
  transform: rotate(45deg);
}

.item-text {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.item-name {
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-processes,
.item-rules {
  overflow: hidden;
  color: var(--text-soft);
  font-size: 10.5px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-bytes {
  flex: 0 0 auto;
  color: var(--text-faint);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.close-foot {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 8px;
  padding: 10px 18px 14px;
  border-top: 1px solid var(--border);
}

.summary {
  margin: 0;
  color: var(--text-faint);
  font-size: 10.5px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn {
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 12px;
}

.btn.ghost {
  border: 1px solid var(--border-strong);
  color: var(--text-soft);
}

.btn.ghost:hover:not(:disabled) {
  background: var(--surface-muted);
  color: var(--text);
}

.btn.primary {
  background: var(--accent);
  color: #fff;
  font-weight: 550;
}

.btn.primary:hover:not(:disabled) {
  background: var(--accent-strong);
}
.title.danger { color: var(--danger); }
.btn.primary.dangerButton { background: #b42c19; }
</style>
