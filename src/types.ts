export type AppRoute =
  | 'login'
  | 'open-store'
  | 'profile-public'
  | 'magazine'
  | 'customer-store'
  | 'cart'
  | 'orders'
  | 'balances'
  | 'notifications'
  | 'account';

export interface CustomerUser {
  id: number;
  customer_id: number | null;
  id_code: string;
  username: string;
  full_name: string;
  shop_name: string;
  phone: string;
  whatsapp: string;
  city: string;
  address: string;
  email: string;
  role_id: number;
  role_name: string;
  balance: number;
  credit_limit: number;
  currency: string;
  isDemo?: boolean;
}

export interface ProductItem {
  id: number;
  barcode: string;
  name: string;
  brand: 'RAKAN' | 'ASEELTOP' | 'GLMOD' | 'BRAVORA' | string;
  brandAr: string;
  category: string;
  price: number;
  wholesaleUnit: string;
  stockQty: number;
  image: string;
  description: string;
  specs: string[];
  featuredInMagazine?: boolean;
  magazineTagline?: string;
}

export interface CartLine {
  product: ProductItem;
  quantity: number;
}

export type OrderStage =
  | 'submitted'
  | 'sales_approved'
  | 'finance_verified'
  | 'warehouse_packing'
  | 'shipped'
  | 'delivered';

export interface CustomerOrder {
  id: string;
  createdAt: string;
  items: {
    productId: number;
    barcode: string;
    name: string;
    brand: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  totalAmount: number;
  currency: string;
  paymentMethod: 'credit' | 'cod' | 'transfer';
  shippingCarrier: string;
  shippingCity: string;
  notes: string;
  stage: OrderStage;
  salesRep: string;
  lastUpdate: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  reference: string;
  type: 'invoice' | 'receipt' | 'credit_note';
  description: string;
  debit: number;
  credit: number;
  runningBalance: number;
}

export interface DebtInstallment {
  id: string;
  dueDate: string;
  amount: number;
  paid: number;
  status: 'paid' | 'upcoming' | 'due_soon';
}

export interface AppNotification {
  id: string;
  direction: 'incoming' | 'outgoing';
  department: 'المبيعات' | 'المالية' | 'المستودع' | 'الإدارة العامة';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  orderRef?: string;
}

export interface ContactDepartment {
  dept: string;
  phones: string[];
}

export interface CompanyDirectory {
  name: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  contacts: ContactDepartment[];
}
