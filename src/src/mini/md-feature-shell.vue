<script setup lang="ts">
defineProps<{ title: string; subtitle?: string; busy?: boolean }>();
const emit = defineEmits<{ back: [] }>();
</script>

<template>
  <div class="f-page">
    <header class="f-head">
      <button class="f-back" :disabled="busy" @click="emit('back')">← 返回</button>
      <div class="f-head-text">
        <strong class="f-title">{{ title }}</strong>
        <span v-if="subtitle" class="f-sub">{{ subtitle }}</span>
      </div>
    </header>
    <div class="f-body"><slot /></div>
    <footer v-if="$slots.footer" class="f-foot"><slot name="footer" /></footer>
  </div>
</template>
