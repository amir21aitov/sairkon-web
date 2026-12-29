<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: '1 нояб. 2026 — 7 нояб. 2026' })
</script>

<template>
  <button class="date-range">
    <span class="date-range__icon"><AppIcon name="calendar" :size="16" /></span>
    <span>{{ label }}</span>
    <AppIcon name="chevron" :size="16" />
  </button>
</template>

<style scoped>
.date-range {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: var(--card);
  border-radius: 14px;
  padding: 10px 16px;
  font-weight: 600;
  font-size: 15px;
  box-shadow: var(--shadow);
}

.date-range__icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
