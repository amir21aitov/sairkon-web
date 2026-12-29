<script setup lang="ts">
import type { GridResult, Paged, ProductRow, StorageItem, Warehouse } from '~/types/api'

const api = useApi()
const PAGE_SIZE = 10

const page = ref(1)
const search = ref('')
const searchDebounced = ref('')
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(search, (v) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    searchDebounced.value = v
    page.value = 1
  }, 350)
})

const { data: uzs } = await useUzs()

// основной склад — для колонки «Остаток»
const { data: warehouses } = await useAsyncData(
  'warehouses',
  () => api<Paged<Warehouse>>('/conduct/warehouses?limit=50&page=1'),
  { server: false }
)
const mainWarehouseId = computed(() => warehouses.value?.data?.[0]?.id ?? null)

const createOpen = ref(false)

const { data: productsRes, pending, refresh } = await useAsyncData(
  'products',
  () =>
    api<GridResult<ProductRow>>('/nomenclature/products', {
      method: 'POST',
      body: {
        categoryIdTree: null,
        brandId: null,
        divisionId: null,
        search: searchDebounced.value,
        searchByBarcode: false,
        page: page.value - 1,
        pageSize: PAGE_SIZE,
        sortModel: [],
        filterModel: { logicOperator: 'and', items: [] }
      }
    }),
  { server: false, watch: [page, searchDebounced] }
)

// остатки и цены основного склада
const { data: storageRes } = await useAsyncData(
  'storage',
  async () => {
    if (!mainWarehouseId.value || !uzs.value?.id) return null
    return api<GridResult<StorageItem>>('/wh/storage/items', {
      method: 'POST',
      body: {
        warehouseId: mainWarehouseId.value,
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
  },
  { server: false, watch: [mainWarehouseId, uzs] }
)

const stockByProduct = computed(() => {
  const map = new Map<number, StorageItem>()
  for (const item of storageRes.value?.rows ?? []) map.set(item.product.id, item)
  return map
})

const total = computed(() => productsRes.value?.rowCount ?? 0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const pageNumbers = computed(() => {
  const n = Math.min(totalPages.value, 5)
  return Array.from({ length: n }, (_, i) => i + 1)
})

const inStockCount = computed(
  () => (storageRes.value?.rows ?? []).filter((s) => toNum(s.quantity.total) > 0).length
)
const lowStockCount = computed(
  () =>
    (storageRes.value?.rows ?? []).filter((s) => {
      const q = toNum(s.quantity.total)
      return q > 0 && q < 100
    }).length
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

function priceFor(p: ProductRow): string {
  const s = stockByProduct.value.get(p.id)
  const tradePrice = s?.trades?.[0]?.price
  if (tradePrice) return `от ${fmtMoney(tradePrice)}`
  if (s?.cost) return `от ${fmtMoney(s.cost)}`
  return '—'
}

function stockFor(p: ProductRow): string {
  const s = stockByProduct.value.get(p.id)
  return s ? fmtInt(s.quantity.total) : '0'
}
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Товары</h1>
      <div class="create">
        <button class="btn-primary create__main" @click="createOpen = true">Создать карточку товара</button>
        <button class="btn-primary create__more" @click="createOpen = true"><AppIcon name="chevron" :size="18" /></button>
      </div>
    </header>

    <ProductCreateModal :open="createOpen" @close="createOpen = false" @created="refresh()" />

    <div class="tabs">
      <button class="tab tab--active">
        Все товары <span class="tab__count tab__count--active">{{ total }}</span>
      </button>
      <button class="tab">
        В продаже <span class="tab__count">{{ inStockCount }}</span>
      </button>
      <button class="tab">
        Заканчиваются <span class="tab__count">{{ lowStockCount }}</span>
      </button>
    </div>

    <div class="card">
      <div class="toolbar">
        <label class="search">
          <AppIcon name="search" :size="18" />
          <input v-model="search" type="text" placeholder="Поиск по наименованию, SKU или штрихкоду" />
        </label>
        <div class="toolbar__actions">
          <button class="btn-ghost"><AppIcon name="filter" :size="17" /> Фильтры</button>
          <button class="btn-ghost"><AppIcon name="download" :size="17" /> Карточки товара</button>
        </div>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th class="th-product">Товар <span class="sort-icon">⇅</span></th>
            <th class="num">Цена <span class="sort-icon">⇅</span></th>
            <th class="num">Остаток, шт <span class="sort-icon">⇅</span></th>
            <th>Категория</th>
            <th>Ед.</th>
            <th class="th-gear"><AppIcon name="gear" :size="18" /></th>
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows" :class="['fade-busy', { 'fade-busy--on': pending && productsRes }]">
          <tr v-if="pending && !productsRes" key="__loading">
            <td colspan="6" class="state">Загрузка…</td>
          </tr>
          <tr v-else-if="!productsRes?.rows?.length" key="__empty">
            <td colspan="6" class="state">Ничего не найдено</td>
          </tr>
          <tr v-for="p in productsRes?.rows ?? []" :key="p.id">
            <td>
              <div class="product-cell">
                <AppIcon name="chevron-r" :size="16" class="expand" />
                <ProductThumb v-bind="thumbFor(p.id)" />
                <div>
                  <div class="product-cell__name">{{ p.name }}</div>
                  <div class="product-cell__meta">
                    ID {{ p.id }}<template v-if="p.article"> · SKU {{ p.article }}</template>
                  </div>
                </div>
              </div>
            </td>
            <td class="num">{{ priceFor(p) }}</td>
            <td class="num strong">{{ stockFor(p) }}</td>
            <td>{{ p.category?.name ?? '—' }}</td>
            <td>{{ p.unit?.name ?? '—' }}</td>
            <td class="td-dots"><button><AppIcon name="dots" :size="18" /></button></td>
          </tr>
        </TransitionGroup>
      </table>

      <div class="table-footer">
        <span class="table-footer__info">
          Показано {{ productsRes?.rows?.length ?? 0 }} из {{ fmtInt(total) }} товаров
        </span>
        <div class="pager">
          <button class="pg" :disabled="page <= 1" @click="page--">
            <AppIcon name="chevron-l" :size="16" />
          </button>
          <button
            v-for="n in pageNumbers"
            :key="n"
            class="pg"
            :class="{ 'pg--active': n === page }"
            @click="page = n"
          >
            {{ n }}
          </button>
          <button class="pg" :disabled="page >= totalPages" @click="page++">
            <AppIcon name="chevron-r" :size="16" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}

.create {
  display: flex;
}

.create__main {
  border-radius: 14px 0 0 14px;
}

.create__more {
  border-radius: 0 14px 14px 0;
  border-left: 1px solid rgba(255, 255, 255, 0.3);
  padding: 12px 14px;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 18px;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 12px;
  background: var(--card);
  font-weight: 600;
  font-size: 14.5px;
  box-shadow: var(--shadow);
  color: var(--text-soft);
}

.tab--active {
  background: #211b2d;
  color: #fff;
}

.tab__count {
  background: var(--bg);
  color: var(--text-soft);
  font-size: 12.5px;
  font-weight: 700;
  min-width: 24px;
  height: 22px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 7px;
}

.tab__count--active {
  background: var(--accent);
  color: #fff;
}

.card {
  padding: 20px 10px 16px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 16px 18px;
}

.search {
  flex: 1;
  max-width: 560px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--bg-soft);
  border-radius: 12px;
  padding: 11px 16px;
  color: var(--text-faint);
}

.search input {
  flex: 1;
  border: none;
  background: none;
  outline: none;
  font-size: 14.5px;
  color: var(--text);
}

.toolbar__actions {
  display: flex;
  gap: 10px;
}

.toolbar__actions .btn-ghost {
  box-shadow: inset 0 0 0 1px var(--border);
}

.th-product {
  width: 44%;
}

.th-gear {
  width: 44px;
  color: var(--text-soft);
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 36px 0;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.expand {
  color: var(--text-faint);
  flex-shrink: 0;
}

.product-cell__name {
  font-weight: 600;
  font-size: 14.5px;
  line-height: 1.35;
}

.product-cell__meta {
  font-size: 13px;
  color: var(--text-faint);
  margin-top: 3px;
}

.strong {
  font-weight: 700;
}

.td-dots {
  text-align: center;
  color: var(--text-soft);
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

.pager {
  display: flex;
  gap: 8px;
}

.pg {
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
}

.pg--active {
  background: var(--accent);
  color: #fff;
}

.pg:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
