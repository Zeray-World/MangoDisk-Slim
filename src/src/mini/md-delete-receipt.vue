<script setup lang="ts">
import type { PermanentDeleteBatchResult } from '@/lib/models/filesystem/permanent-delete';
import { formatBytes, formatCount } from '@/mini/presentation';

defineProps<{ receipt: PermanentDeleteBatchResult }>();
</script>

<template>
  <div class="f-msg receipt">
    已删除 {{ formatCount(receipt.removedPaths.length) }} 项，释放{{ receipt.releasedBytesIsEstimate ? '约' : '' }}
    {{ formatBytes(receipt.releasedBytes) }}
    <span v-if="receipt.alreadyAbsentPaths?.length"> · 已不存在 {{ receipt.alreadyAbsentPaths.length }} 项</span>
    <details v-if="receipt.failed.length">
      <summary>失败 {{ receipt.failed.length }} 项，查看原因</summary>
      <div v-for="item in receipt.failed" :key="item.path">
        {{ item.path }} · {{ item.message || item.reason || '请重新扫描' }}
      </div>
    </details>
  </div>
</template>

<style scoped>
.receipt { flex: none; max-height: 90px; overflow: auto; overflow-wrap: anywhere; user-select: text; }
summary { color: var(--danger); cursor: pointer; }
</style>
