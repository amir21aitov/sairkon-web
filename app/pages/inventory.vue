<script setup lang="ts">
import type { InventoryDoc, Paged, Warehouse } from '~/types/api'

const api = useApi()
const { data: uzs } = await useUzs()
const uzsRate = computed(() => uzs.value?.rate ?? 1)

const { data, pending } = await useAsyncData(
  'inventory',
  async () => {
    const [whRes, docsRes] = await Promise.all([
      api<Paged<Warehouse>>('/conduct/warehouses?limit=50&page=1'),
      api<Paged<InventoryDoc>>('/wh/inventory/documents', {
        method: 'POST',
        body: {
          limit: 50,
          page: 1,
          filters: { warehouseId: null, status: null },
          search: null
        }
      })
    ])
    return { warehouses: whRes.data, docs: docsRes.data }
  },
  { server: false }
)

const docs = computed(() => data.value?.docs ?? [])
const warehouses = computed(() => data.value?.warehouses ?? [])

const inProgress = computed(
  () => docs.value.filter((d) => [0, -1, 6].includes(d.status.value)).length
)
const completed = computed(() => docs.value.filter((d) => d.status.value === 7).length)

// последняя инвентаризация по каждому складу
const byWarehouse = computed(() => {
  const map = new Map<number, InventoryDoc>()
  for (const d of docs.value) {
    if (!map.has(d.warehouse.id)) map.set(d.warehouse.id, d)
  }
  return warehouses.value.map((w) => ({ warehouse: w, doc: map.get(w.id) ?? null }))
})

const completedDocs = computed(() => docs.value.filter((d) => d.status.value === 7))

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function diffPercent(d: InventoryDoc): string {
  const before = toNum(d.amount.before)
  const diff = toNum(d.amount.diff)
  if (!before || !diff) return ''
  return `${diff > 0 ? '+' : '−'}${Math.abs((diff / before) * 100).toFixed(1)}%`
}
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Инвентаризации</h1>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="clipboard" label="Всего складов" :value="String(warehouses.length)" tone="purple" />
      <StatCard icon="play" label="В процессе" :value="String(inProgress)" tone="blue" />
      <StatCard icon="check-circle" label="Завершено" :value="String(completed)" tone="green" />
      <StatCard icon="warning" label="Просрочено" value="0" tone="red" />
    </section>

    <div class="tabs">
      <button class="tab tab--active">По магазинам</button>
      <button class="tab">История инвентаризаций</button>
    </div>

    <div class="card main-card">
      <div class="toolbar">
        <button class="select"><AppIcon name="store" :size="17" /> Все магазины <AppIcon name="chevron" :size="15" /></button>
        <button class="select">Все статусы <AppIcon name="chevron" :size="15" /></button>
        <div class="toolbar__spacer" />
        <button class="btn-ghost refresh"><AppIcon name="refresh" :size="17" /></button>
        <button class="btn-primary"><AppIcon name="plus" :size="17" /> Создать инвентаризацию</button>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Склад / магазин <span class="sort-icon">⇅</span></th>
            <th>Статус</th>
            <th>Начало <span class="sort-icon">⇅</span></th>
            <th>Завершение</th>
            <th>Ответственный</th>
            <th>Действия</th>
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-if="pending" key="__loading">
            <td colspan="6" class="state">Загрузка…</td>
          </tr>
          <tr v-for="row in byWarehouse" :key="row.warehouse.id">
            <td>
              <div class="store-cell">
                <span class="store-cell__icon"><AppIcon name="store" :size="20" /></span>
                <div>
                  <div class="store-cell__name">{{ row.warehouse.name }}</div>
                  <div class="store-cell__addr">{{ row.doc?.title ?? 'Инвентаризаций не было' }}</div>
                </div>
              </div>
            </td>
            <td>
              <span v-if="!row.doc" class="badge">—</span>
              <span v-else-if="row.doc.status.value === 7" class="badge badge--green">✓ Завершена</span>
              <span v-else-if="row.doc.status.value === 1" class="badge badge--red">Отменена</span>
              <span v-else class="badge badge--blue">▶ В процессе</span>
            </td>
            <td>{{ row.doc ? fmtDateTime(row.doc.created.date) : '—' }}</td>
            <td>{{ row.doc?.completed ? fmtDateTime(row.doc.completed.date) : '—' }}</td>
            <td>
              <div v-if="row.doc" class="person">
                <span class="person__avatar">{{ initials(row.doc.created.name) }}</span>
                {{ row.doc.created.name }}
              </div>
              <span v-else>—</span>
            </td>
            <td>
              <div class="actions">
                <button class="action"><AppIcon name="eye" :size="18" /></button>
                <button class="action"><AppIcon name="dots" :size="18" /></button>
              </div>
            </td>
          </tr>
        </TransitionGroup>
      </table>
    </div>

    <div class="card history-card">
      <h2 class="card-title">Последние инвентаризации</h2>
      <table class="table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Склад / магазин</th>
            <th>Статус</th>
            <th class="num">Сумма (до)</th>
            <th class="num">Сумма (факт)</th>
            <th class="num">Разница</th>
            <th>Результат</th>
            <th />
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-if="!pending && !completedDocs.length" key="__empty">
            <td colspan="8" class="state">Завершённых инвентаризаций пока нет</td>
          </tr>
          <tr v-for="d in completedDocs" :key="d.id">
            <td>{{ fmtDate(d.completed?.date ?? d.created.date) }}</td>
            <td class="strong">{{ d.warehouse.name }}</td>
            <td><span class="badge badge--green">✓ Завершена</span></td>
            <td class="num">{{ fmtMoney(toNum(d.amount.before) * uzsRate) }}</td>
            <td class="num">{{ fmtMoney(toNum(d.amount.after) * uzsRate) }}</td>
            <td class="num" :class="{ diff: toNum(d.amount.diff) !== 0 }">
              {{ fmtMoney(toNum(d.amount.diff) * uzsRate) }}
            </td>
            <td>
              <span v-if="toNum(d.amount.diff) === 0" class="badge badge--green">Совпадает</span>
              <span v-else class="badge badge--red">Расхождение {{ diffPercent(d) }}</span>
            </td>
            <td><button class="action"><AppIcon name="eye" :size="18" /></button></td>
          </tr>
        </TransitionGroup>
      </table>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 22px;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
}

.tab {
  padding: 11px 20px;
  border-radius: 12px;
  background: var(--card);
  font-weight: 600;
  font-size: 14.5px;
  color: var(--text-soft);
  box-shadow: var(--shadow);
}

.tab--active {
  background: var(--accent);
  color: #fff;
}

.main-card {
  padding: 18px 10px 10px;
  margin-bottom: 22px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 10px 16px;
  flex-wrap: wrap;
}

.select {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: var(--bg-soft);
  border-radius: 12px;
  padding: 11px 16px;
  font-weight: 600;
  font-size: 14px;
}

.toolbar__spacer {
  flex: 1;
}

.refresh {
  padding: 11px 13px;
  box-shadow: inset 0 0 0 1px var(--border);
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 32px 0;
}

.store-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.store-cell__icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.store-cell__name {
  font-weight: 700;
  font-size: 15px;
}

.store-cell__addr {
  font-size: 13px;
  color: var(--text-soft);
  margin-top: 2px;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.person__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-2);
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.actions {
  display: flex;
  gap: 6px;
}

.action {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-soft);
  background: var(--bg-soft);
}

.history-card {
  padding: 22px 10px 10px;
}

.history-card .card-title {
  font-size: 20px;
  font-weight: 800;
  padding: 0 16px 14px;
}

.strong {
  font-weight: 600;
}

.diff {
  color: var(--red);
  font-weight: 700;
}
</style>
