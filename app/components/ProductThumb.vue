<script setup lang="ts">
withDefaults(defineProps<{ emoji: string; from: string; to: string; size?: number }>(), { size: 52 })
</script>

<template>
  <span
    class="thumb"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      background: `linear-gradient(135deg, ${from}, ${to})`,
      fontSize: `${Math.round(size * 0.45)}px`
    }"
  >{{ emoji }}</span>
</template>

<style scoped>
.thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  flex-shrink: 0;
}
</style>
