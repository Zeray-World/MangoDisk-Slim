<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue';

import {
  STAR_REMINDER_PROJECT_URL,
  type StarReminderChoice,
} from '@/mini/star-reminder';

const props = defineProps<{
  /** How many times the app has been opened, shown in the prompt title. */
  launchCount: number;
  /** Data URL for `1.ico` stored next to the executable. */
  iconSrc: string | null;
}>();
const emit = defineEmits<{ choose: [action: StarReminderChoice]; openProject: [] }>();

const dialog = ref<HTMLElement | null>(null);
let previousFocus: HTMLElement | null = null;

function chooseLater(): void {
  emit('choose', 'later');
}

function chooseStarred(): void {
  emit('choose', 'starred');
}

function chooseOpen(): void {
  emit('choose', 'open');
}

function openProject(): void {
  emit('openProject');
}

/** Keep keyboard focus inside the dialog; Escape means "later", never permanent. */
function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    chooseLater();
    return;
  }
  if (event.key !== 'Tab') return;
  const buttons = Array.from(dialog.value?.querySelectorAll<HTMLButtonElement>('button') ?? []);
  if (!buttons.length) return;
  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  const activeIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (event.shiftKey) {
    if (activeIndex <= 0) {
      event.preventDefault();
      last.focus();
    }
  } else if (activeIndex === -1 || activeIndex === buttons.length - 1) {
    event.preventDefault();
    first.focus();
  }
}

onMounted(async () => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  await nextTick();
  dialog.value?.focus();
});

// Restore focus after the dialog is removed from the DOM.
onUnmounted(() => {
  previousFocus?.focus();
});
</script>

<template>
  <div class="reminder-backdrop" @keydown="onKeydown">
    <section
      ref="dialog"
      class="reminder"
      role="dialog"
      aria-modal="true"
      aria-labelledby="star-reminder-title"
      tabindex="-1"
      :data-launch-count="props.launchCount"
    >
      <div class="reminder-side">
        <span class="reminder-brand" aria-hidden="true">Ciallo～(∠・ω&lt; )⌒☆</span>
        <img
          v-if="props.iconSrc"
          class="reminder-icon"
          :src="props.iconSrc"
          alt=""
          draggable="false"
        />
        <div v-else class="reminder-icon reminder-icon-fallback" aria-hidden="true">Ciallo</div>
      </div>
      <div class="reminder-main">
        <h2 id="star-reminder-title" class="reminder-title">
          使用 {{ props.launchCount }} 次啦，要不要点个 star? 求求!
        </h2>
        <p class="reminder-link-row">
          <span>项目链接:</span>
          <button type="button" class="reminder-link" @click="openProject">
            {{ STAR_REMINDER_PROJECT_URL }}
          </button>
        </p>
        <div class="reminder-actions">
          <button type="button" class="star-btn star-secondary" @click="chooseLater">
            下次再说
          </button>
          <button type="button" class="star-btn star-secondary" @click="chooseStarred">点过啦</button>
          <button type="button" class="star-btn star-primary" @click="chooseOpen">现在就去点</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.reminder-backdrop {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(47 36 29 / 34%);
  backdrop-filter: blur(4px);
}

.reminder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: min(330px, 100%);
  aspect-ratio: 1;
  padding: 18px;
  overflow: hidden;
  border: 1px solid var(--border-strong);
  border-radius: 16px;
  background: var(--surface);
  box-shadow: 0 18px 44px rgb(47 36 29 / 26%);
  color: var(--text);
  outline: none;
}

.reminder-side {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.reminder-brand {
  color: var(--text-faint);
  font-size: 9px;
  letter-spacing: -0.02em;
  line-height: 1.2;
  white-space: nowrap;
}

.reminder-icon {
  display: block;
  width: 104px;
  height: 104px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-muted);
  object-fit: cover;
}

.reminder-icon-fallback {
  display: grid;
  place-items: center;
  background: var(--accent-soft);
  color: var(--accent-strong);
  font-size: 14px;
  font-weight: 700;
}

.reminder-main {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-width: 0;
}

.reminder-title {
  margin: 0;
  color: var(--text);
  font-size: 15px;
  font-weight: 650;
  line-height: 1.4;
  text-align: center;
}

.reminder-link-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 4px;
  max-width: 100%;
  margin: 0;
  color: var(--text-soft);
  font-size: 10.5px;
  line-height: 1.45;
}

.reminder-link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent-strong);
  font: inherit;
  text-align: left;
  text-decoration: underline;
  text-underline-offset: 2px;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.reminder-link:hover {
  color: var(--accent);
}

.reminder-link:focus-visible {
  border-radius: 3px;
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.reminder-actions {
  display: flex;
  gap: 8px;
  width: 100%;
  padding-top: 4px;
}

.star-btn {
  display: inline-flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 5px 6px;
  border-radius: 999px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background 0.12s ease,
    color 0.12s ease,
    border-color 0.12s ease;
}

.star-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.star-secondary {
  border: 1px solid var(--border-strong);
  background: var(--surface-muted);
  color: var(--text-soft);
}

.star-secondary:hover {
  background: var(--accent-soft);
  color: var(--accent-strong);
}

.star-primary {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: #fff;
  box-shadow: 0 6px 14px rgb(229 103 10 / 22%);
}

.star-primary:hover {
  border-color: var(--accent-strong);
  background: var(--accent-strong);
}

@media (prefers-reduced-motion: reduce) {
  .star-btn {
    transition: none;
  }
}
</style>
