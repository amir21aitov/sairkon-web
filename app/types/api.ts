export interface Paged<T> {
  meta: { current: number; size: number; total: number; pages: number }
  data: T[]
}

export interface GridResult<T> {
  rowCount: number
  rows: T[]
}

export interface Named {
  id: number
  name: string
}

export interface Warehouse {
  id: number
  name: string
  types?: { value: number; name: string }
  is_delete?: boolean
}

export interface ProductRow {
  id: number
  name: string
  category: Named | null
  unit: Named | null
  brand: Named | null
  division: Named | null
  article: string | null
  ikpu: string | null
  isDelete: boolean
}

export interface StorageItem {
  id: number
  product: {
    id: number
    name: string
    article: string | null
    category: Named | null
    unit: (Named & { divisible: boolean }) | null
  }
  cost: string
  quantity: { total: string; reserve: string }
  trades: { id: number; name: string; price: string }[]
}

export interface SaleRow {
  id: number
  adapter: string
  channel: { value: number; name: string }
  status: { value: number; name: string }
  statusStore: { value: number; name: string }
  statusPayment: { value: number; name: string }
  amount: string
  currency: { id: number; name: string; rate: string; amount: string; discount: string | null }
  created: { id: number; name: string; date: string }
  completedAt: string | null
}

export interface SaleProduct {
  id: number
  product: { id: number; name: string; primeCost: string; unit: Named | null }
  warehouse: Named
  trade: Named
  quantity: string
  cost: string
  offerCost: string
  discount: string
  created: { id: number; name: string; date: string }
}

export interface InventoryDoc {
  id: number
  title: string
  comment: string | null
  amount: { before: string | null; after: string | null; diff: string | null }
  status: { value: number; name: string }
  warehouse: Named
  created: { date: string; id: number; name: string }
  completed: { date: string; id: number; name: string } | null
}

export interface CategoryNode {
  id: number
  name: string
  products: number
  children: CategoryNode[]
}

export interface Role {
  id: number
  name: string
}

export interface Staff {
  id: number
  username: string
  name: string
  contact: string | null
  is_delete: boolean
  role: Role | null
}

export interface StaffSession {
  sId: string
  staff: {
    id: number
    username: string
    device: { value: number; name: string }
    browser: { value: number; name: string }
    isMaster: boolean
    ipV4: string
    origin: string
    userAgent: string
  }
  isCurrent: boolean
  loginAt: string
  lastSyncAt: string
  expiredAt: string
}

export interface SystemSettings {
  pricingMethod: string
  taxSys: { name: string; ndsOn: boolean; ndsValue: number }
  numberVisual: { value: number; name: string; thousands: string; decimals: string }
}

export interface TurnoverItem {
  product: { id: number; name: string; category: Named | null; brand: Named | null; unit: Named | null }
  opening: { qty: string; amount: string }
  closing: { qty: string; amount: string }
  turnover: { qtyIn: string; qtyOut: string; amountIn: string; amountOut: string }
  revaluation: string
}

export interface TurnoverReport {
  dateFrom: string
  dateTo: string
  currency: Named
  warehouses: { warehouseId: number; warehouseName: string; items: TurnoverItem[] }[]
}

export interface BalanceItem {
  warehouse: Named
  product: { id: number; name: string; category: Named | null; brand: Named | null; unit: Named | null }
  qty: string
  amount: string
}

export interface BalanceReport {
  date: string
  currency: Named
  items: BalanceItem[]
}
