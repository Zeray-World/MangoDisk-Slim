<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { CleanupResult } from '@/lib/models/cleanup/cleanup';
import { formatBytes } from '@/mini/presentation';

const props = defineProps<{
  report: CleanupResult | null;
  names: Record<string, string>;
  cancelling: boolean;
}>();
const emit = defineEmits<{ close: []; cancel: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
const expected = computed(() => props.report?.actions.reduce(
  (sum, item) => sum + (item.status === 'previewed' ? item.bytesExpected : 0), 0
) ?? 0);
const reasons: Record<string, string> = {
  runningProcesses: '应用运行中', itemsSkipped: '部分跳过', preflightFailed: '检查未通过',
  requiredToolUnavailable: '缺少工具', cleanerUnavailable: '暂不可用',
  nameExclusionsUnsupported: '不支持排除条件', cancelled: '已取消',
};
onMounted(() => dialog.value?.showModal());
</script>

<template>
  <dialog ref="dialog" aria-labelledby="preview-title" @keydown.stop @cancel.prevent="report ? emit('close') : emit('cancel')">
    <h2 id="preview-title">{{ report ? '清理预演' : '正在核对所选位置…' }}</h2>
    <p>不删除文件，不关闭应用。正式清理时会重新检查。</p>
    <template v-if="report">
      <strong>预演通过的项目预计可释放 {{ formatBytes(expected) }}</strong>
      <ul>
        <li v-for="item in report.actions" :key="item.ruleId">
          <span>{{ names[item.ruleId] ?? item.ruleId }}</span>
          <b v-if="item.status === 'previewed'">{{ formatBytes(item.bytesExpected) }}</b>
          <em v-else>{{ item.runningProcesses.join('、') || reasons[item.reasonCode ?? ''] || '未通过预演' }}</em>
        </li>
      </ul>
      <button @click="emit('close')">返回调整</button>
    </template>
    <button v-else :disabled="cancelling" @click="emit('cancel')">{{ cancelling ? '正在停止…' : '停止预演' }}</button>
  </dialog>
</template>

<style scoped>
dialog { width: min(490px, 94vw); color: var(--text); background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
dialog::backdrop { background: #1c130d66; }
h2 { font-size: 17px; margin: 0; }
p { color: var(--text-soft); font-size: 12px; }
strong { color: var(--accent-strong); }
ul { padding: 0; max-height: 43vh; overflow: auto; }
li { display: flex; justify-content: space-between; padding: 7px 3px; gap: 12px; border-bottom: 1px solid var(--border); overflow-wrap: anywhere; }
b { flex: none; font-weight: 500; }
em { color: var(--danger); font-style: normal; }
button { float: right; background: var(--accent); color: white; border-radius: 8px; padding: 7px 15px; }
</style>
