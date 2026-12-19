<script setup lang="ts">
import { computed } from 'vue';

import type { TraversalProgress } from '@/lib/models/presentation/progress';
import type { FeatureEntry } from '@/mini/features';
import { formatBytes } from '@/mini/presentation';

const props = defineProps<{
  scanning: boolean;
  canceling: boolean;
  progress: TraversalProgress | null;
  error: string;
  diskLabel: string;
  customCount: number;
}>();
const emit = defineEmits<{ scan: []; cancel: []; custom: []; feature: [feature: FeatureEntry] }>();

const FEATURE_ENTRIES: Array<{ id: FeatureEntry; label: string }> = [
  { id: 'large-files', label: '大文件' },
  { id: 'duplicates', label: '重复文件' },
  { id: 'analysis', label: '空间分析' },
  { id: 'privacy', label: '隐私清理' },
  { id: 'uninstall', label: '卸载应用' },
];

const foundBytes = computed(() => props.progress?.foundBytes ?? 0);
const currentPath = computed(() => props.progress?.currentPath ?? '');
const stepText = computed(() => {
  const progress = props.progress;
  if (!progress || !progress.totalSteps) return '正在准备扫描…';
  return `正在检查 ${Math.min(progress.completedSteps + 1, progress.totalSteps)}/${progress.totalSteps}`;
});
</script>

<template>
  <div class="stage">
    <template v-if="!scanning">
      <button class="orb" :disabled="false" @click="emit('scan')">
        <span class="orb-glow" aria-hidden="true"></span>
        <svg class="orb-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="11"
            cy="11"
            r="6.4"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
          />
          <path
            d="m15.8 15.8 4 4"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        <span class="orb-text">立即扫描</span>
      </button>
      <p class="hint">扫描系统、应用与浏览器里的可清理垃圾</p>
      <p v-if="diskLabel" class="disk">{{ diskLabel }}</p>
      <button class="custom" @click="emit('custom')">
        自定义清理内容
        <span v-if="customCount" class="custom-count">{{ customCount }}</span>
      </button>
      <div class="features">
        <button
          v-for="entry in FEATURE_ENTRIES"
          :key="entry.id"
          class="feature"
          @click="emit('feature', entry.id)"
        >
          {{ entry.label }}
        </button>
      </div>
      <p v-if="error" class="error">{{ error }}</p>
    </template>

    <template v-else>
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ring-track" cx="60" cy="60" r="52" />
          <circle class="ring-spin" cx="60" cy="60" r="52" />
        </svg>
        <div class="ring-center">
          <strong>{{ formatBytes(foundBytes) }}</strong>
          <span>已发现</span>
        </div>
      </div>
      <p class="step">{{ stepText }}</p>
      <p class="path" :title="currentPath">{{ currentPath || '—' }}</p>
      <button class="cancel" :disabled="canceling" @click="emit('cancel')">
        {{ canceling ? '正在停止…' : '取消' }}
      </button>
    </template>
  </div>
</template>

<style scoped>
.stage {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 18px 20px 22px;
}

.orb {
  position: relative;
  display: grid;
  width: 150px;
  height: 150px;
  place-content: center;
  justify-items: center;
  gap: 6px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 28%, #ffb066 0%, #f8871f 46%, #e5670a 100%);
  box-shadow:
    0 16px 32px rgb(229 103 10 / 26%),
    inset 0 1px 0 rgb(255 255 255 / 45%);
  color: #fff;
  transition:
    transform 0.14s ease,
    box-shadow 0.14s ease;
}

.orb:hover {
  transform: translateY(-1px) scale(1.015);
  box-shadow:
    0 20px 38px rgb(229 103 10 / 32%),
    inset 0 1px 0 rgb(255 255 255 / 45%);
}

.orb:active {
  transform: scale(0.985);
}

.orb-icon {
  width: 30px;
  height: 30px;
}

.orb-text {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: 0.01em;
}

.orb-glow {
  position: absolute;
  inset: -14px;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(248 135 31 / 18%), transparent 68%);
  pointer-events: none;
}

.hint {
  margin: 0;
  color: var(--text-soft);
  font-size: 12px;
  text-align: center;
}

.disk {
  margin: 0;
  color: var(--text-faint);
  font-size: 11.5px;
}

.custom {
  padding: 5px 13px;
  border: 1px solid var(--border-strong);
  border-radius: 999px;
  color: var(--text-soft);
  font-size: 11.5px;
}

.custom:hover {
  background: var(--surface);
  color: var(--text);
}

.custom-count {
  margin-left: 5px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 10px;
  font-weight: 600;
}

.features {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 5px;
  max-width: 320px;
}

.feature {
  padding: 3px 9px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--text-soft);
  font-size: 10.5px;
}

.feature:hover {
  border-color: var(--border-strong);
  background: var(--surface);
  color: var(--text);
}

.error {
  max-width: 330px;
  margin: 0;
  color: var(--danger);
  font-size: 11.5px;
  text-align: center;
  word-break: break-all;
}

.ring-wrap {
  position: relative;
  width: 150px;
  height: 150px;
}

.ring {
  width: 150px;
  height: 150px;
  transform: rotate(-90deg);
}

.ring-track {
  fill: none;
  stroke: var(--accent-soft);
  stroke-width: 9;
}

.ring-spin {
  fill: none;
  stroke: var(--accent);
  stroke-width: 9;
  stroke-linecap: round;
  stroke-dasharray: 80 246;
}

@media (prefers-reduced-motion: no-preference) {
  .ring-spin {
    animation: ring-rotate 1.05s linear infinite;
  }
}

@keyframes ring-rotate {
  to {
    transform: rotate(360deg);
    transform-origin: 60px 60px;
  }
}

.ring-center {
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 2px;
}

.ring-center strong {
  font-size: 19px;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}

.ring-center span {
  color: var(--text-faint);
  font-size: 11px;
}

.step {
  margin: 0;
  color: var(--text-soft);
  font-size: 12px;
}

.path {
  width: 100%;
  margin: 0;
  overflow: hidden;
  color: var(--text-faint);
  font-size: 10.5px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  direction: rtl;
}

.cancel {
  padding: 5px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  color: var(--text-soft);
  font-size: 12px;
}

.cancel:hover:not(:disabled) {
  background: var(--surface);
  color: var(--text);
}
</style>
