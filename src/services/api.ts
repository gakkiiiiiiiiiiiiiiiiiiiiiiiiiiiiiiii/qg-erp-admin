import type {
  AccessCatalog,
  Customer,
  Order,
  Product,
  QuotationImport,
  Role,
  Settings,
  Summary,
  Supplier,
  UserAccount,
} from '../types'
import { http } from '@/utils/http'
import { getToken, formatToken } from '@/utils/auth'

async function request<T>(method: 'get' | 'post' | 'put', path: string, data?: unknown): Promise<T> {
  return http.request<{ success: boolean; data: T }>(method, path, data ? { data } : undefined).then(res => res.data)
}

export const api = {
  summary: () => request<Summary>('get', '/summary'),
  suppliers: () => request<Supplier[]>('get', '/suppliers'),
  supplierDetail: (id: string) => request<Supplier & { quotationImports?: QuotationImport[]; products?: Product[] }>('get', `/suppliers/${id}`),
  customers: () => request<Customer[]>('get', '/customers'),
  customerDetail: (id: string) => request<Customer & { orders?: Order[] }>('get', `/customers/${id}`),
  products: () => request<Product[]>('get', '/products'),
  orders: () => request<Order[]>('get', '/orders'),
  orderDetail: (id: string) => request<Order>('get', `/orders/${id}`),
  quotationImports: () => request<QuotationImport[]>('get', '/quotation-imports'),
  quotationDetail: (id: string) => request<QuotationImport>('get', `/quotation-imports/${id}`),
  settings: () => request<Settings>('get', '/settings/profit-rate'),
  accessCatalog: () => request<AccessCatalog>('get', '/access/catalog'),
  roles: () => request<Role[]>('get', '/roles'),
  createRole: (payload: {
    code: string
    name: string
    status: string
    remark: string
    permissions: string[]
    menuKeys: string[]
  }) => request<Role>('post', '/roles', payload),
  updateRole: (id: string, payload: {
    name?: string
    status?: string
    remark?: string
    permissions?: string[]
    menuKeys?: string[]
  }) => request<Role>('put', `/roles/${id}`, payload),
  users: () => request<UserAccount[]>('get', '/users'),
  createUser: (payload: {
    username: string
    password: string
    nickname: string
    roles: string[]
    permissions: string[]
    status: string
  }) => request<UserAccount>('post', '/users', payload),
  updateUser: (id: string, payload: {
    nickname?: string
    password?: string
    roles?: string[]
    permissions?: string[]
    status?: string
  }) => request<UserAccount>('put', `/users/${id}`, payload),
  createSupplier: (payload: Partial<Supplier>) =>
    request<Supplier>('post', '/suppliers', payload),
  updateSupplier: (id: string, payload: Partial<Supplier>) =>
    request<Supplier>('put', `/suppliers/${id}`, payload),
  createCustomer: (payload: Partial<Customer>) =>
    request<Customer>('post', '/customers', payload),
  updateCustomer: (id: string, payload: Partial<Customer>) =>
    request<Customer>('put', `/customers/${id}`, payload),
  createOrder: (payload: Partial<Order>) =>
    request<Order>('post', '/orders', payload),
  uploadQuotationImport: async (payload: { supplierId: string; quotationDate: string; file: File }) => {
    const formData = new FormData()
    formData.append('supplierId', payload.supplierId)
    formData.append('quotationDate', payload.quotationDate)
    formData.append('file', payload.file)

    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || '/api'}/quotation-imports`, {
      method: 'POST',
      headers: getToken()?.accessToken
        ? { Authorization: formatToken(getToken().accessToken) }
        : undefined,
      body: formData,
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || '报价导入失败')
    }

    const result = await response.json()
    return result.data as QuotationImport
  },
  updateProfitRate: (profitRate: number) =>
    request<Settings>('put', '/settings/profit-rate', { profitRate }),
}
