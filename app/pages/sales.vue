<script setup lang="ts">
import type { GridResult, SaleProduct, SaleRow } from '~/types/api'

const api = useApi()

interface SaleLine {
  saleId: number
  time: string
  date: string
  name: string
  sku: string | null
  primeCost: number
  qty: number
  total: number
  productId: number
}

const { data, pending } = await useAsyncData(
  'sales-lines',
  async () => {
    const res = await api<GridResult<SaleRow>>('/transaction/sales', {
      method: 'POST',
      body: {
        warehouseId: null,
        productId: null,
        search: '',
        page: 0,
        pageSize: 50,
        sortModel: [],
        filterModel: { logicOperator: 'and', items: [] }
      }
    })
    const sales = res.rows.filter((s) => s.status.name !== 'CANCELED')
    const productLists = await Promise.all(
      sales.map((s) =>
        api<SaleProduct[]>(`/transaction/sales/${s.id}/products`).catch(() => [] as SaleProduct[])
      )
    )
    const lines: SaleLine[] = []
    let itemsSold = 0
    let revenue = 0
    for (let i = 0; i < sales.length; i++) {
      const sale = sales[i]!
      const rate = toNum(sale.currency.rate) || 1
      revenue += toNum(sale.currency.amount)
      for (const sp of productLists[i]!) {
        const qty = toNum(sp.quantity)
        itemsSold += qty
        lines.push({
          saleId: sale.id,
          time: fmtTime(sale.completedAt ?? sale.created.date),
          date: fmtDate(sale.completedAt ?? sale.created.date),
          name: sp.product.name,
          sku: null,
          primeCost: toNum(sp.product.primeCost) * rate,
          qty,
          total: toNum(sp.cost) * qty - toNum(sp.discount),
          productId: sp.product.id
        })
      }
    }
    const avgCheck = sales.length ? revenue / sales.length : 0
    return { lines, itemsSold, revenue, avgCheck, saleCount: res.rowCount }
  },
  { server: false }
)

const thumbs = ['📄', '🖼️', '🎈', '🗒️', '📁', '🧴', '📦', '🖊️']
const palettes = [
  ['#dbeafe', '#93c5fd'],
  ['#fef3c7', '#fcd34d'],
  ['#fee2e2', '#fca5a5'],
  ['#fce7f3', '#f9a8d4'],
  ['#e5e7eb', '#9ca3af'],
  ['#dcfce7', '#86efac']
]
function thumbFor(id: number) {
  return {
    emoji: thumbs[id % thumbs.length]!,
    from: palettes[id % palettes.length]![0]!,
    to: palettes[id % palettes.length]![1]!
  }
}
</script>

<template>
  <div>
    <header class="head">
      <div class="head__left">
        <h1 class="page-title">Продажи</h1>
      </div>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="cart" label="Продано товаров" :value="`${fmtInt(data?.itemsSold)} шт.`" tone="purple" />
      <StatCard icon="coins" label="Выручка" :value="fmtMoney(data?.revenue)" tone="purple" />
      <StatCard icon="receipt" label="Средний чек" :value="fmtMoney(data?.avgCheck)" tone="purple" />
    </section>

    <div class="card">
      <div class="card-head">
        <h2 class="card-title">Продажи по времени</h2>
        <button class="btn-ghost"><AppIcon name="download" :size="17" /> Экспорт в Excel</button>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Время <span class="sort-icon">↓</span></th>
            <th class="th-product">Товар</th>
            <th class="num">Себестоимость</th>
            <th class="num">Кол-во, шт.</th>
            <th class="num">Сумма, сум</th>
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-if="pending" key="__loading">
            <td colspan="5" class="state">Загрузка…</td>
          </tr>
          <tr v-else-if="!data?.lines?.length" key="__empty">
            <td colspan="5" class="state">Продаж пока нет</td>
          </tr>
          <tr v-for="(line, i) in data?.lines ?? []" :key="`${line.saleId}-${i}`">
            <td>
              <div class="time">{{ line.time }}</div>
              <div class="date">{{ line.date }}</div>
            </td>
            <td>
              <div class="product-cell">
                <ProductThumb v-bind="thumbFor(line.productId)" :size="48" />
                <div>
                  <div class="product-cell__name">{{ line.name }}</div>
                  <div class="product-cell__meta">Чек №{{ line.saleId }}</div>
                </div>
              </div>
            </td>
            <td class="num strong">{{ fmtMoney(line.primeCost) }}</td>
            <td class="num strong">{{ fmtInt(line.qty) }} шт.</td>
            <td class="num strong">{{ fmtMoney(line.total) }}</td>
          </tr>
        </TransitionGroup>
      </table>

      <div class="table-footer">
        <span class="table-footer__info">
          Показано {{ data?.lines?.length ?? 0 }} позиций из {{ fmtInt(data?.saleCount) }} продаж
        </span>
      </div>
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

.card {
  padding: 22px 10px 16px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 18px;
}

.card-title {
  font-size: 20px;
  font-weight: 800;
}

.card-head .btn-ghost {
  box-shadow: inset 0 0 0 1px var(--border);
}

.th-product {
  width: 44%;
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 36px 0;
}

.time {
  font-weight: 700;
  font-size: 15px;
}

.date {
  font-size: 12.5px;
  color: var(--text-soft);
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-cell__name {
  font-weight: 600;
  font-size: 14.5px;
  line-height: 1.35;
}

.product-cell__meta {
  font-size: 13px;
  color: var(--accent-2);
  margin-top: 3px;
}

.strong {
  font-weight: 700;
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 16px 6px;
}

.table-footer__info {
  color: var(--text-soft);
  font-size: 14.5px;
}
</style>
