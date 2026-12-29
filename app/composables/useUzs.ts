import type { Paged } from '~/types/api'

interface Currency {
  id: number
  name: string
  rate: string
}

/** id и курс валюты UZS (суммы бэкенд хранит в базовой валюте — USD). */
export function useUzs() {
  return useAsyncData(
    'currency-uzs',
    async () => {
      const res = await useApi()<Paged<Currency>>('/conduct/currencies?limit=50&page=1&search=')
      const uzs = res.data.find((c) => c.name === 'UZS')
      return { id: uzs?.id ?? null, rate: toNum(uzs?.rate) || 1 }
    },
    { server: false }
  )
}
