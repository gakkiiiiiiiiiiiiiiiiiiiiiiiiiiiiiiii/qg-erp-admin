export interface Summary {
  supplierCount: number
  customerCount: number
  productCount: number
  orderCount: number
  latestOrderNo: string
  defaultProfitRate: number
}

export interface Supplier {
  id: string
  code: string
  name: string
  contactName: string
  contactPhone: string
  address: string
  settlementMethod: string
  remark: string
  status: 'active' | 'disabled'
}

export interface Customer {
  id: string
  code: string
  name: string
  contactName: string
  contactPhone: string
  deliveryAddress: string
  settlementMethod: string
  remark: string
  status: 'active' | 'disabled'
}

export interface Product {
  id: string
  code: string
  name: string
  specification: string
  unit: string
  latestCostPrice: number
  defaultSalePrice: number
  supplierId: string
  supplierName: string
  remark: string
  status: 'active' | 'disabled'
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  specification: string
  unit: string
  quantity: number
  costPrice: number
  salePrice: number
  amount: number
}

export interface Order {
  id: string
  orderNo: string
  customerId: string
  customerName: string
  contactPhone: string
  deliveryAddress: string
  orderDate: string
  totalAmount: number
  totalAmountUppercase: string
  deliveryNoteImageUrl: string
  status: 'draft' | 'confirmed' | 'voided'
  createdBy: string
  remark: string
  items: OrderItem[]
}

export interface QuotationItem {
  id: string
  productName: string
  specification: string
  unit: string
  costPrice: number
  remark: string
}

export interface QuotationImport {
  id: string
  supplierId: string
  supplierName: string
  sourceFileName: string
  sourceFileType: 'pdf' | 'excel' | 'image'
  quotationDate: string
  ocrStatus: 'pending' | 'completed' | 'failed'
  reviewStatus: 'draft' | 'confirmed'
  importedBy: string
  importedAt: string
  remark: string
  items: QuotationItem[]
}

export interface Settings {
  profitRate: number
}

export interface Role {
  id: string
  code: string
  name: string
  status: 'active' | 'disabled'
  remark: string
  permissions: string
  menuKeys: string
}

export interface UserAccount {
  id: string
  username: string
  nickname: string
  avatar: string
  roles: string
  permissions: string
  status: 'active' | 'disabled'
  createdAt: string
  updatedAt: string
}

export interface AccessCatalog {
  menus: Array<{
    key: string
    title: string
    children: Array<{
      key: string
      title: string
    }>
  }>
  permissions: string[]
}
