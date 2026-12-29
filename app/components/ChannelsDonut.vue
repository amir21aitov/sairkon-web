<script setup lang="ts">
const channels = [
  { name: 'Uzum Market', percent: 34, amount: '29,8 млн', color: '#8b2ff5' },
  { name: 'Wildberries', percent: 22, amount: '19,3 млн', color: '#f5b60a' },
  { name: 'Ozon', percent: 16, amount: '14,0 млн', color: '#2196f3' },
  { name: 'Yandex Market', percent: 12, amount: '10,5 млн', color: '#f43f5e' },
  { name: 'Офлайн-магазины', percent: 16, amount: '13,9 млн', color: '#22c55e' }
]

const R = 80
const STROKE = 34
const C = 2 * Math.PI * R

const segments = computed(() => {
  let offset = 0
  return channels.map((ch) => {
    const len = (ch.percent / 100) * C
    const seg = { ...ch, dasharray: `${len} ${C - len}`, dashoffset: -offset }
    offset += len
    return seg
  })
})
</script>

<template>
  <div class="donut">
    <div class="donut__chart">
      <svg viewBox="0 0 220 220" width="220" height="220">
        <g transform="rotate(-90 110 110)">
          <circle
            v-for="seg in segments"
            :key="seg.name"
            cx="110"
            cy="110"
            :r="R"
            fill="none"
            :stroke="seg.color"
            :stroke-width="STROKE"
            :stroke-dasharray="seg.dasharray"
            :stroke-dashoffset="seg.dashoffset"
          />
        </g>
      </svg>
      <div class="donut__center">
        <div class="donut__total">87,5 млн</div>
        <div class="donut__unit">сум</div>
      </div>
    </div>
    <ul class="donut__legend">
      <li v-for="ch in channels" :key="ch.name">
        <span class="dot" :style="{ background: ch.color }" />
        <span class="name">{{ ch.name }}</span>
        <span class="pct">{{ ch.percent }}%</span>
        <span class="amt">{{ ch.amount }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.donut {
  display: flex;
  align-items: center;
  gap: 28px;
}

.donut__chart {
  position: relative;
  flex-shrink: 0;
}

.donut__center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.donut__total {
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.donut__unit {
  font-size: 15px;
  color: var(--text-soft);
}

.donut__legend {
  list-style: none;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.donut__legend li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14.5px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}

.name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pct {
  font-weight: 700;
  width: 42px;
  text-align: right;
}

.amt {
  color: var(--text-soft);
  width: 70px;
  text-align: right;
  white-space: nowrap;
}
</style>
