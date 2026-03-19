import { useAsyncState, useDebounceFn } from '@vueuse/core'
import { computed, ref } from 'vue'
import { api } from '../services/api'

export function useDashboardData() {
  const keyword = ref('')

  const summary = useAsyncState(api.summary(), null, { immediate: true })
  const suppliers = useAsyncState(api.suppliers(), [], { immediate: true })
  const customers = useAsyncState(api.customers(), [], { immediate: true })
  const products = useAsyncState(api.products(), [], { immediate: true })
  const orders = useAsyncState(api.orders(), [], { immediate: true })
  const quotationImports = useAsyncState(api.quotationImports(), [], { immediate: true })
  const settings = useAsyncState(api.settings(), { profitRate: 0.18 }, { immediate: true })

  const filteredProducts = computed(() => {
    const search = keyword.value.trim().toLowerCase()

    if (!search) {
      return products.state.value
    }

    return products.state.value.filter((item) =>
      `${item.name}${item.specification}${item.supplierName}`.toLowerCase().includes(search),
    )
  })

  const refreshAll = async () => {
    await Promise.all([
      summary.execute(),
      suppliers.execute(),
      customers.execute(),
      products.execute(),
      orders.execute(),
      quotationImports.execute(),
      settings.execute(),
    ])
  }

  const setSearch = useDebounceFn((value: string) => {
    keyword.value = value
  }, 200)

  return {
    keyword,
    summary,
    suppliers,
    customers,
    products,
    orders,
    quotationImports,
    settings,
    filteredProducts,
    refreshAll,
    setSearch,
  }
}
