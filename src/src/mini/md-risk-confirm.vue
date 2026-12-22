<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';

import type { CleanupImpact, PresentedScanRuleResult } from '@/lib/models/cleanup/cleanup';
import { formatBytes, formatCount } from '@/mini/presentation';

const props = defineProps<{
  rules: PresentedScanRuleResult[];
  busy: boolean;
}>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const dialog = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;

const IMPACT_ORDER: CleanupImpact[] = ['permanent', 'offline', 'redownload', 'rebuild', 'unnoticeable'];
const IMPACT_TEXT: Record<CleanupImpact, { label: string; detail: string }> = {
  permanent: {
    label: '永久删除',
    detail: '这些内容删除后无法恢复，请确认已经不再需要。',
  },
  offline: {
    label: '可能影响离线使用',
    detail: '删除后相关程序或资源可能需要重新联网获取，离线时可能不可用。',
  },
  redownload: {
    label: '需要重新下载',
    detail: '删除后需要重新下载依赖、资源或更新包，首次使用会变慢。',
  },
  rebuild: {
    label: '需要重建',
    detail: '缓存会在下次使用时重新生成，首次启动可能变慢。',
  },
  unnoticeable: {
    label: '无感清理',
    detail: '只清理历史日志或临时文件，不影响账号、设置和个人文件。',
  },
};

const grouped = computed(() =>
  IMPACT_ORDER.map(impact => ({
    impact,
    label: IMPACT_TEXT[impact].label,
    detail: IMPACT_TEXT[impact].detail,
    rules: props.rules.filter(rule => rule.impact === impact),
  })).filter(group => group.rules.length > 0)
);

const totalBytes = computed(() => props.rules.reduce((total, rule) => total + rule.bytes, 0));
const hasPermanent = computed(() => props.rules.some(rule => rule.impact === 'permanent'));

function confirm(): void {
  if (props.busy) return;
  emit('confirm');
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
  }
}

onMounted(async () => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  window.addEventListener('keydown', onKeydown, true);
  await nextTick();
  dialog.value?.focus();
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown, true);
  previousFocus?.focus?.();
});
</script>

<template>
  <div class="risk-backdrop" role="presentation" @click.self="cancel">
    <section ref="dialog" class="risk-card" role="alertdialog" aria-modal="true" aria-label="清理风险确认" tabindex="-1">
      <header class="risk-head">
        <h2 class="title">清理前请确认影响</h2>
        <p class="subtitle">
          已选 {{ formatCount(rules.length) }} 项需要确认的清理项，预计 {{ formatBytes(totalBytes) }}。
          取消不会删除任何文件。
        </p>
      </header>

      <ul class="groups">
        <li v-for="group in grouped" :key="group.impact" class="group">
          <div class="group-head">
            <span class="badge" :class="group.impact">{{ group.label }}</span>
            <span class="group-count">{{ formatCount(group.rules.length) }} 项</span>
          </div>
          <p class="group-detail">{{ group.detail }}</p>
          <ul class="rule-list">
            <li v-for="rule in group.rules" :key="rule.ruleId" class="rule">
              <span class="rule-name" :title="rule.name">{{ rule.name }}</span>
              <span class="rule-size">{{ formatBytes(rule.bytes) }}</span>
            </li>
          </ul>
        </li>
      </ul>

      <footer class="risk-foot">
        <span class="note" :class="{ danger: hasPermanent }">
          {{ hasPermanent ? '包含永久删除项：删除后无法恢复。' : '确认后才会开始清理。' }}
        </span>
        <div class="actions">
          <button class="secondary" :disabled="busy" @click="cancel">取消</button>
          <button class="primary" :disabled="busy" @click="confirm">确认并继续</button>
        </div>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.risk-backdrop {
  position: absolute;
  inset: 0;
  z-index: 26;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgb(47 36 29 / 34%);
  backdrop-filter: blur(4px);
}

.risk-card {
  display: flex;
  flex-direction: column;
  width: min(460px, 100%);
  max-height: min(540px, 100%);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 18px 44px rgb(47 36 29 / 26%);
  color: var(--text);
  outline: none;
}

.risk-head {
  flex: 0 0 auto;
  padding: 16px 18px 8px;
}

.title {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 650;
}

.subtitle {
  margin: 0;
  color: var(--text-soft);
  font-size: 11.5px;
  line-height: 1.5;
}

.groups {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  margin: 0;
  padding: 4px 14px 8px;
  overflow-y: auto;
  list-style: none;
}

.group {
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--bg-soft);
}

.group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.badge {
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-soft);
  font-size: 10.5px;
  font-weight: 600;
}

.badge.permanent {
  background: rgb(200 40 40 / 12%);
  border-color: transparent;
  color: #b42318;
}

.badge.offline,
.badge.redownload {
  background: var(--accent-soft);
  border-color: transparent;
  color: var(--accent-strong);
}

.group-count {
  color: var(--text-faint);
  font-size: 10.5px;
}

.group-detail {
  margin: 4px 0 6px;
  color: var(--text-soft);
  font-size: 11px;
  line-height: 1.5;
}

.rule-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.rule {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 11.5px;
}

.rule-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rule-size {
  flex: 0 0 auto;
  color: var(--text-soft);
  font-variant-numeric: tabular-nums;
}

.risk-foot {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-soft);
}

.note {
  color: var(--text-faint);
  font-size: 11px;
}

.note.danger {
  color: #b42318;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
