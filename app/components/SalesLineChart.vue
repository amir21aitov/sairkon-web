<script setup lang="ts">
interface Point {
  label: string
  value: number // в млн сум
}

const props = withDefaults(defineProps<{ points?: Point[] }>(), {
  points: () => [
    { label: '1 ноя', value: 6.5 },
    { label: '2 ноя', value: 8.3 },
    { label: '3 ноя', value: 9.4 },
    { label: '4 ноя', value: 13.4 },
    { label: '5 ноя', value: 11.6 },
    { label: '6 ноя', value: 13.6 },
    { label: '7 ноя', value: 16.4 }
  ]
})

const W = 640
const H = 220
const PAD_L = 8
const PAD_R = 14
const PAD_T = 12
const PAD_B = 8

const maxVal = computed(() => {
  const m = Math.max(...props.points.map((p) => p.value), 0.001)
  // округляем вверх до «красивого» шага
  const steps = [0.2, 0.4, 1, 2, 4, 10, 20, 40, 100, 200, 400, 1000]
  return steps.find((s) => s >= m) ?? Math.ceil(m / 100) * 100
})

const x = (i: number) =>
  PAD_L + (props.points.length > 1 ? (i / (props.points.length - 1)) * (W - PAD_L - PAD_R) : (W - PAD_L - PAD_R) / 2)
const y = (v: number) => PAD_T + (1 - v / maxVal.value) * (H - PAD_T - PAD_B)

const linePath = computed(() =>
  props.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.value)}`).join(' ')
)
const areaPath = computed(
  () => `${linePath.value} L${x(props.points.length - 1)},${H - PAD_B} L${x(0)},${H - PAD_B} Z`
)

const gridLines = computed(() => [0, 1, 2, 3, 4].map((i) => (maxVal.value / 4) * i))

function fmtGrid(v: number): string {
  if (v === 0) return '0'
  const s = v >= 10 ? v.toFixed(0) : String(Math.round(v * 10) / 10)
  return `${s} млн`
}
</script>

<template>
  <div class="chart">
    <div class="chart__y">
      <span v-for="g in [...gridLines].reverse()" :key="g">{{ fmtGrid(g) }}</span>
    </div>
    <div class="chart__plot">
      <svg :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" class="chart__svg">
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8b2ff5" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#8b2ff5" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <line
          v-for="g in gridLines"
          :key="g"
          :x1="PAD_L"
          :x2="W - PAD_R"
          :y1="y(g)"
          :y2="y(g)"
          stroke="#eceaf4"
          stroke-width="1"
        />
        <path :d="areaPath" fill="url(#areaFill)" />
        <path :d="linePath" fill="none" stroke="#8b2ff5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        <circle
          v-for="(p, i) in points"
          :key="p.label"
          :cx="x(i)"
          :cy="y(p.value)"
          r="5.5"
          fill="#fff"
          stroke="#8b2ff5"
          stroke-width="2.5"
        />
      </svg>
      <div class="chart__x">
        <span v-for="p in points" :key="p.label">{{ p.label }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  gap: 10px;
}

.chart__y {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 6px 0 26px;
  font-size: 13px;
  color: var(--text-soft);
  text-align: right;
  white-space: nowrap;
}

.chart__plot {
  flex: 1;
  min-width: 0;
}

.chart__svg {
  width: 100%;
  height: 220px;
  display: block;
}

.chart__x {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-soft);
  margin-top: 6px;
  padding: 0 2px;
}
</style>
