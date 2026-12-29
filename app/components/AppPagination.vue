<script setup lang="ts">
withDefaults(defineProps<{ pages?: number[]; last?: string; current?: number }>(), {
  pages: () => [1, 2, 3, 4, 5],
  last: '2 570',
  current: 1
})
</script>

<template>
  <div class="pagination">
    <button class="page page--nav"><AppIcon name="chevron-l" :size="16" /></button>
    <button
      v-for="p in pages"
      :key="p"
      class="page"
      :class="{ 'page--active': p === current }"
    >
      {{ p }}
    </button>
    <span class="page page--dots">…</span>
    <button class="page page--wide">{{ last }}</button>
    <button class="page page--nav"><AppIcon name="chevron-r" :size="16" /></button>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page {
  min-width: 38px;
  height: 38px;
  padding: 0 8px;
  border-radius: 11px;
  background: var(--bg-soft);
  font-weight: 600;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
  transition: background 0.15s;
}

.page:hover {
  background: var(--accent-soft);
}

.page--active {
  background: var(--accent);
  color: #fff;
}

.page--active:hover {
  background: var(--accent);
}

.page--dots {
  background: none;
  color: var(--text-faint);
}

.page--wide {
  padding: 0 12px;
}

.page--nav {
  color: var(--text-soft);
}
</style>
