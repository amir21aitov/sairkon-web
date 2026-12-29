<script setup lang="ts">
withDefaults(
  defineProps<{
    icon: string
    label: string
    value: string
    delta?: string
    tone?: 'purple' | 'blue' | 'red' | 'green' | 'orange'
    valueTone?: 'default' | 'red'
  }>(),
  { tone: 'purple', valueTone: 'default' }
)
</script>

<template>
  <div class="stat card">
    <span class="stat__icon" :class="`stat__icon--${tone}`">
      <AppIcon :name="icon" :size="26" />
    </span>
    <div class="stat__body">
      <div class="stat__label">{{ label }}</div>
      <div class="stat__row">
        <span class="stat__value" :class="{ 'stat__value--red': valueTone === 'red' }">{{ value }}</span>
        <span v-if="delta" class="badge badge--green">↑ {{ delta }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 22px 24px;
}

.stat__icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat__icon--purple {
  background: var(--accent-soft);
  color: var(--accent-2);
}

.stat__icon--blue {
  background: var(--blue-soft);
  color: var(--blue);
}

.stat__icon--red {
  background: var(--red-soft);
  color: var(--red);
}

.stat__icon--green {
  background: var(--green-soft);
  color: var(--green);
}

.stat__icon--orange {
  background: var(--orange-soft);
  color: var(--orange);
}

.stat__label {
  font-size: 15px;
  color: var(--text);
  font-weight: 500;
  margin-bottom: 2px;
}

.stat__row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stat__value {
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.stat__value--red {
  color: var(--red);
}
</style>
