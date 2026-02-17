
export enum Role {
  OWNER = 'OWNER',
  MANAGER = 'MANAGER',
  CASHIER = 'CASHIER'
}

export enum SubscriptionPlan {
  BASIC = 'BASIC',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE'
}

export enum PaymentType {
  CASH = 'CASH',
  CARD_API = 'CARD_API',
  CREDIT = 'CREDIT',
  SPLIT = 'SPLIT'
}

export enum POStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  RECEIVED = 'RECEIVED',
  CANCELLED = 'CANCELLED'
}

export interface Company {
  id: string;
  name: string;
  ownerEmail: string;
  plan: SubscriptionPlan;
  status: 'ACTIVE' | 'EXPIRED' | 'TRIAL';
  stripeCustomerId?: string;
}

export interface Branch {
  id: string;
  companyId: string;
  name: string;
  location: string;
  phone: string;
  isMainBranch: boolean;
}

export interface User {
  id: string;
  companyId: string;
  branchId?: string; // Optional for Global Owners
  name: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface Product {
  id: string;
  companyId: string;
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  costPrice: number;
  sellingPrice: number;
}

export interface BranchInventory {
  companyId: string;
  branchId: string;
  productId: string;
  quantity: number;
  minStockLevel: number;
  avgDailySales: number; // For AI reordering
}

export interface Sale {
  id: string;
  companyId: string;
  branchId: string;
  invoiceNumber: string;
  paymentType: PaymentType;
  subtotal: number;
  vatAmount: number;
  totalAmount: number;
  amountPaid: number;
  paymentRef?: string; // Stripe/Card Ref
  items: SaleItem[];
  createdAt: string;
  customerId?: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

// Added missing Customer interface
export interface Customer {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  email?: string;
  creditBalance: number;
}

// Added missing Expense interface
export interface Expense {
  id: string;
  companyId: string;
  branchId?: string;
  title: string;
  amount: number;
  category: string;
  createdAt: string;
}

// Added missing Supplier interface
export interface Supplier {
  id: string;
  companyId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

// Added missing PurchaseOrder interface
export interface PurchaseOrder {
  id: string;
  supplierId: string;
  branchId: string;
  status: POStatus;
  totalAmount: number;
  items: {
    productId: string;
    quantity: number;
    costPrice: number;
  }[];
  createdAt: string;
}

// Added missing CartItem interface for POS terminal
export interface CartItem extends Product {
  quantity: number;
  branchStock: number;
}

export interface AIForecast {
  productId: string;
  predictedSales7Days: number;
  confidenceScore: number;
  suggestedReorder: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface AppState {
  company: Company | null;
  user: User | null;
  branches: Branch[];
  products: Product[];
  branchInventory: BranchInventory[];
  categories: { id: string; name: string }[];
  customers: Customer[];
  sales: Sale[];
  purchaseOrders: PurchaseOrder[];
  auditLogs: any[];
  forecasts: AIForecast[];
  settings: {
    vatPercentage: number;
    currency: string;
    lastBackup?: string;
  };
  isOnline: boolean;
  expenses: Expense[];
  suppliers: Supplier[];
}
