<script setup lang="ts">
import type { GridResult, Paged, ProductRow, SaleRow, StorageItem, Warehouse } from '~/types/api'

const api = useApi()
const { data: uzs } = await useUzs()

const LOW_STOCK_THRESHOLD = 100

const { data } = await useAsyncData(
  'dashboard',
  async () => {
    const [productsRes, whRes, salesRes] = await Promise.all([
      api<GridResult<ProductRow>>('/nomenclature/products', {
        method: 'POST',
        body: {
          categoryIdTree: null,
          brandId: null,
          divisionId: null,
          search: '',
          searchByBarcode: false,
          page: 0,
          pageSize: 1,
          sortModel: [],
          filterModel: { logicOperator: 'and', items: [] }
        }
      }),
      api<Paged<Warehouse>>('/conduct/warehouses?limit=50&page=1'),
      api<GridResult<SaleRow>>('/transaction/sales', {
        method: 'POST',
        body: {
          warehouseId: null,
          productId: null,
          search: '',
          page: 0,
          pageSize: 100,
          sortModel: [],
          filterModel: { logicOperator: 'and', items: [] }
        }
      })
    ])

    // низкие остатки по первому складу
    let lowStock = 0
    const mainWh = whRes.data[0]
    if (mainWh && uzs.value?.id) {
      const storage = await api<GridResult<StorageItem>>('/wh/storage/items', {
        method: 'POST',
        body: {
          warehouseId: mainWh.id,
          inCurrencyId: uzs.value.id,
          categoryIdTree: null,
          brandId: null,
          divisionId: null,
          search: '',
          searchByBarcode: false,
          page: 0,
          pageSize: 500,
          sortModel: [],
          filterModel: { logicOperator: 'and', items: [] }
        }
      })
      lowStock = storage.rows.filter((s) => toNum(s.quantity.total) < LOW_STOCK_THRESHOLD).length
    }

    const sales = salesRes.rows.filter((s) => s.status.name !== 'CANCELED')
    const revenue = sales.reduce((acc, s) => acc + toNum(s.currency.amount), 0)

    // продажи по дням за последние 7 дней
    const days: { label: string; value: number }[] = []
    const byDay = new Map<string, number>()
    const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    for (const s of sales) {
      const d = parseApiDate(s.completedAt ?? s.created.date)
      if (!d) continue
      byDay.set(dayKey(d), (byDay.get(dayKey(d)) ?? 0) + toNum(s.currency.amount))
    }
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const key = dayKey(d)
      days.push({
        label: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', ''),
        value: (byDay.get(key) ?? 0) / 1_000_000
      })
    }

    return {
      productCount: productsRes.rowCount,
      storeCount: whRes.data.filter((w) => w.name.toLowerCase().includes('магазин')).length,
      warehouseCount: whRes.data.length,
      lowStock,
      revenue,
      days
    }
  },
  { server: false, watch: [uzs] }
)

const tasks = [
  { title: 'Распечатать этикетки (1 200 шт.)', priority: 'Высокий', tone: 'badge--red' },
  { title: 'Собрать товары для отправки (8 заказов)', priority: 'Высокий', tone: 'badge--red' },
  { title: 'Переместить товары между ячейками', priority: 'Средний', tone: 'badge--orange' },
  { title: 'Подготовить заказ для Магазина Чиланзар', priority: 'Средний', tone: 'badge--orange' }
]

const alerts = computed(() => [
  {
    icon: 'warning',
    tone: 'red',
    title: `${data.value?.lowStock ?? 0} товаров с низким остатком`
  },
  { icon: 'box', tone: 'purple', title: '3 смены не закрыты' },
  {
    icon: 'store',
    tone: 'blue',
    title: 'Инвентаризация: Магазин Юнусабад',
    subtitle: 'Запланирована на воскресенье'
  }
])

// продажи по каналам — в API пока нет разбивки, демо-данные
</script>

<template>
  <div>
    <header class="head">
      <div class="head__left">
        <h1 class="page-title">Главная панель</h1>
        <DateRange label="Последние 7 дней" />
      </div>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="box" label="Уникальных товаров" :value="fmtInt(data?.productCount)" tone="purple" />
      <StatCard icon="store" label="Складов и магазинов" :value="String(data?.warehouseCount ?? 0)" tone="blue" />
      <StatCard
        icon="warning"
        label="Товары с низким остатком"
        :value="String(data?.lowStock ?? 0)"
        tone="red"
        value-tone="red"
      />
    </section>

    <section class="middle">
      <div class="card sales-card">
        <div class="sales-card__top">
          <div>
            <div class="sales-card__title">
              Продажи
              <span class="info"><AppIcon name="info" :size="17" /></span>
            </div>
            <div class="sales-card__value">{{ fmtMoney(data?.revenue) }}</div>
          </div>
          <div class="sales-card__delta">
            <span class="badge badge--green">за 7 дней</span>
          </div>
        </div>
        <SalesLineChart v-if="data" :points="data.days" />
      </div>

      <div class="card channels-card">
        <h2 class="card-title">Продажи по каналам</h2>
        <ChannelsDonut />
      </div>
    </section>

    <section class="bottom">
      <div class="card tasks-card">
        <div class="tasks-card__head">
          <span class="tasks-card__icon"><AppIcon name="tasks" :size="22" /></span>
          <h2 class="card-title">Задачи на сегодня</h2>
          <span class="count">12</span>
        </div>
        <ul class="tasks-list">
          <li v-for="t in tasks" :key="t.title">
            <span class="checkbox" />
            <span class="tasks-list__title">{{ t.title }}</span>
            <span class="badge" :class="t.tone">{{ t.priority }}</span>
          </li>
        </ul>
        <NuxtLink to="/tasks" class="tasks-card__all">Все задачи →</NuxtLink>
      </div>

      <div class="card alerts-card">
        <div class="tasks-card__head">
          <span class="alerts-card__icon"><AppIcon name="bell" :size="22" /></span>
          <h2 class="card-title">Важно</h2>
        </div>
        <ul class="alerts-list">
          <li v-for="a in alerts" :key="a.title">
            <span class="alert-icon" :class="`alert-icon--${a.tone}`">
              <AppIcon :name="a.icon" :size="20" />
            </span>
            <span class="alerts-list__body">
              <span class="alerts-list__title">{{ a.title }}</span>
              <span v-if="a.subtitle" class="alerts-list__sub">{{ a.subtitle }}</span>
            </span>
            <AppIcon name="chevron-r" :size="18" class="alerts-list__arrow" />
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}

.head__left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 22px;
}

.middle {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 20px;
  margin-bottom: 22px;
}

.bottom {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 20px;
}

.card-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.sales-card {
  padding: 24px 26px;
}

.sales-card__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 18px;
}

.sales-card__title {
  font-size: 20px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info {
  color: var(--text-faint);
  display: inline-flex;
}

.sales-card__value {
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-top: 4px;
}

.sales-card__delta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.channels-card {
  padding: 24px 26px;
}

.channels-card .card-title {
  margin-bottom: 22px;
}

.tasks-card,
.alerts-card {
  padding: 24px 26px;
}

.tasks-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.tasks-card__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.alerts-card__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--red-soft);
  color: var(--red);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.count {
  background: var(--accent);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  min-width: 26px;
  height: 24px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
}

.tasks-list {
  list-style: none;
}

.tasks-list li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}

.tasks-list li:last-child {
  border-bottom: none;
}

.checkbox {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  border: 2px solid #d4d1e0;
  flex-shrink: 0;
}

.tasks-list__title {
  flex: 1;
  font-size: 15px;
}

.tasks-card__all {
  display: inline-block;
  margin-top: 12px;
  color: var(--accent-2);
  font-weight: 700;
  font-size: 15px;
}

.alerts-list {
  list-style: none;
}

.alerts-list li {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
}

.alerts-list li:last-child {
  border-bottom: none;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.alert-icon--red {
  background: var(--red-soft);
  color: var(--red);
}

.alert-icon--purple {
  background: var(--accent-soft);
  color: var(--accent-2);
}

.alert-icon--blue {
  background: var(--blue-soft);
  color: var(--blue);
}

.alerts-list__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.alerts-list__title {
  font-weight: 600;
  font-size: 15px;
}

.alerts-list__sub {
  font-size: 13.5px;
  color: var(--text-soft);
  margin-top: 2px;
}

.alerts-list__arrow {
  color: var(--text-faint);
}

@media (max-width: 1280px) {
  .middle,
  .bottom {
    grid-template-columns: 1fr;
  }
}
</style>
