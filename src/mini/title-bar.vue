<script setup lang="ts">
import { minimizeWindow, closeWindow } from '@/mini/shell';

defineProps<{ elevated: boolean; busy: boolean; elevating: boolean; compact: boolean }>();
const emit = defineEmits<{ elevate: [] }>();

function onElevate() {
  emit('elevate');
}
</script>

<template>
  <header class="titlebar" data-tauri-drag-region>
    <div class="brand" data-tauri-drag-region>
      <svg class="mark" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2.6c3.9 4.2 6.6 7.4 6.6 10.6a6.6 6.6 0 0 1-13.2 0C5.4 10 8.1 6.8 12 2.6Z"
          fill="currentColor"
          opacity="0.16"
        />
        <path
          d="M12 3.4c3.5 3.8 5.9 6.8 5.9 9.8a5.9 5.9 0 0 1-11.8 0c0-3 2.4-6 5.9-9.8Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        />
        <path
          d="M9.2 6.6c-2 1.7-3.3 3.6-3.3 5.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </svg>
      <span class="name" data-tauri-drag-region>MangoDisk</span>
      <span v-if="!compact" class="tag" data-tauri-drag-region>清理</span>
      <span v-if="elevated" class="badge" data-tauri-drag-region>管理员</span>
    </div>

    <div class="actions">
      <button
        class="icon-btn shield"
        :class="{ active: elevated }"
        :disabled="busy || elevating"
        :title="elevated ? '当前已是管理员权限' : '以管理员身份重启（可清理更多系统垃圾）'"
        @click="onElevate"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3.2 19 6v5.4c0 4.2-2.9 7.6-7 9.4-4.1-1.8-7-5.2-7-9.4V6l7-2.8Z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
          <path
            d="m9.2 12.1 2 2 3.6-3.9"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <button class="icon-btn" title="最小化" @click="minimizeWindow()">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 12h12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
        </svg>
      </button>
      <button class="icon-btn close" title="关闭" @click="closeWindow()">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="m7 7 10 10M17 7 7 17"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>
  </header>
</template>

<style scoped>
.titlebar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  padding: 0 6px 0 12px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-soft);
}

.brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.mark {
  width: 17px;
  height: 17px;
  color: var(--accent);
}

.name {
  font-weight: 650;
  font-size: 12.5px;
  letter-spacing: -0.01em;
}

.tag {
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 10.5px;
  font-weight: 600;
}

.badge {
  padding: 1px 6px;
  border-radius: 5px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  color: var(--text-soft);
  font-size: 10.5px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.icon-btn {
  display: grid;
  width: 30px;
  height: 28px;
  place-items: center;
  border-radius: 6px;
  color: var(--text-soft);
  transition:
    background 0.12s ease,
    color 0.12s ease;
}

.icon-btn svg {
  width: 16px;
  height: 16px;
}

.icon-btn:hover:not(:disabled) {
  background: var(--surface);
  color: var(--text);
}

.icon-btn.shield.active {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

.icon-btn.close:hover {
  background: #e5484d;
  color: #fff;
}
</style>
