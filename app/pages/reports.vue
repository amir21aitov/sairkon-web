<script setup lang="ts">
import type { BalanceReport, TurnoverReport } from '~/types/api'

const api = useApi()
const { data: uzs } = await useUzs()

function pad(n: number) {
  return String(n).padStart(2, '0')
}
function apiDate(d: Date, end = false) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${end ? '23:59:59' : '00:00:00'}`
}

const { data, pending } = await useAsyncData(
  'reports',
  async () => {
    if (!uzs.value?.id) return null
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const [turnover, balance] = await Promise.all([
      api<TurnoverReport>('/reporting/wh/turnover', {
        method: 'POST',
        body: {
          dateFrom: apiDate(monthStart),
          dateTo: apiDate(now, true),
          inCurrencyId: uzs.value.id
        }
      }),
      api<BalanceReport>('/reporting/wh/balance', {
        method: 'POST',
        body: {
          date: apiDate(now, true),
          warehouseIds: [],
          categoryIds: [],
          brandIds: [],
          productIds: [],
          inCurrencyId: uzs.value.id
        }
      })
    ])
    return { turnover, balance }
  },
  { server: false, watch: [uzs] }
)

const stockValue = computed(() =>
  (data.value?.balance?.items ?? []).reduce((acc, i) => acc + toNum(i.amount), 0)
)
const stockQty = computed(() =>
  (data.value?.balance?.items ?? []).reduce((acc, i) => acc + toNum(i.qty), 0)
)
const positions = computed(() => data.value?.balance?.items?.length ?? 0)

const monthLabel = computed(() =>
  new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })
)
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Отчёты и аналитика</h1>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="coins" label="Стоимость остатков" :value="fmtMoney(stockValue)" tone="purple" />
      <StatCard icon="box" label="Товаров на складах" :value="`${fmtInt(stockQty)} шт.`" tone="blue" />
      <StatCard icon="chart" label="Позиций в остатках" :value="String(positions)" tone="green" />
    </section>

    <div class="card report-card">
      <div class="card-head">
        <h2 class="card-title">Оборотная ведомость — {{ monthLabel }}</h2>
        <button class="btn-ghost"><AppIcon name="download" :size="17" /> Экспорт в Excel</button>
      </div>

      <div v-if="pending" class="state">Загрузка…</div>
      <div v-else-if="!data?.turnover?.warehouses?.length" class="state">Движений за период нет</div>

      <div v-for="wh in data?.turnover?.warehouses ?? []" :key="wh.warehouseId" class="wh-block">
        <div class="wh-block__title">
          <span class="wh-block__icon"><AppIcon name="store" :size="18" /></span>
          {{ wh.warehouseName }}
        </div>
        <table class="table">
          <thead>
            <tr>
              <th>Товар</th>
              <th class="num">Нач. остаток</th>
              <th class="num">Приход</th>
              <th class="num">Расход</th>
              <th class="num">Кон. остаток</th>
              <th class="num">Сумма, сум</th>
            </tr>
          </thead>
          <TransitionGroup tag="tbody" name="rows">
            <tr v-for="item in wh.items" :key="item.product.id">
              <td>
                <div class="product-name">{{ item.product.name }}</div>
                <div class="product-meta">{{ item.product.category?.name }}</div>
              </td>
              <td class="num">{{ fmtInt(item.opening.qty) }}</td>
              <td class="num in">+{{ fmtInt(item.turnover.qtyIn) }}</td>
              <td class="num out">−{{ fmtInt(item.turnover.qtyOut) }}</td>
              <td class="num strong">{{ fmtInt(item.closing.qty) }}</td>
              <td class="num strong">{{ fmtMoney(item.closing.amount) }}</td>
            </tr>
          </TransitionGroup>
        </table>
      </div>
    </div>

    <div class="card report-card">
      <div class="card-head">
        <h2 class="card-title">Остатки по складам</h2>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Склад</th>
            <th>Товар</th>
            <th class="num">Остаток</th>
            <th class="num">Сумма, сум</th>
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-if="pending" key="__loading">
            <td colspan="4" class="state">Загрузка…</td>
          </tr>
          <tr v-else-if="!data?.balance?.items?.length" key="__empty">
            <td colspan="4" class="state">Остатков нет</td>
          </tr>
          <tr v-for="(item, i) in data?.balance?.items ?? []" :key="`${item.warehouse.id}-${item.product.id}-${i}`">
            <td>{{ item.warehouse.name }}</td>
            <td class="strong">{{ item.product.name }}</td>
            <td class="num strong">{{ fmtInt(item.qty) }} {{ item.product.unit?.name ?? '' }}</td>
            <td class="num strong">{{ fmtMoney(item.amount) }}</td>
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
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 22px;
}

.report-card {
  padding: 22px 10px 14px;
  margin-bottom: 22px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 16px;
}

.card-title {
  font-size: 20px;
  font-weight: 800;
}

.card-head .btn-ghost {
  box-shadow: inset 0 0 0 1px var(--border);
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 32px 0;
}

.wh-block {
  margin-bottom: 18px;
}

.wh-block__title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 15.5px;
  padding: 8px 16px 10px;
}

.wh-block__icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.product-name {
  font-weight: 600;
  font-size: 14.5px;
}

.product-meta {
  font-size: 12.5px;
  color: var(--text-soft);
  margin-top: 2px;
}

.in {
  color: var(--green);
  font-weight: 600;
}

.out {
  color: var(--red);
  font-weight: 600;
}

.strong {
  font-weight: 700;
}
</style>
