
export enum Role {
  ADMIN = 'ADMIN',
  CASHIER = 'CASHIER'
}

export enum PaymentType {
  CASH = 'CASH',
  CARD = 'CARD',
  CREDIT = 'CREDIT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  minStockLevel: number;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  creditBalance: number;
  createdAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  paymentType: PaymentType;
  subtotal: number;
  vatAmount: number;
  discount: number;
  totalAmount: number;
  amountPaid: number;
  changeAmount: number;
  customerId?: string;
  items: SaleItem[];
  createdAt: string;
}

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  createdAt: string;
}

export interface AppState {
  user: User | null;
  products: Product[];
  categories: Category[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  settings: {
    vatPercentage: number;
    currency: string;
    shopName: string;
  };
}
