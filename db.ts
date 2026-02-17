
import { AppState, Role, PaymentType, Product, Category, Customer, Sale, Expense } from './types';

const INITIAL_STATE: AppState = {
  user: {
    id: 'u-1',
    name: 'Admin User',
    email: 'admin@retailflow.com',
    role: Role.ADMIN,
    created_at: new Date().toISOString()
  },
  products: [
    { id: 'p-1', name: 'Fresh Milk 1L', sku: 'SKU-001', barcode: '1234567890', categoryId: 'c-1', costPrice: 1.2, sellingPrice: 2.5, stockQuantity: 50, minStockLevel: 10, createdAt: new Date().toISOString() },
    { id: 'p-2', name: 'Organic Eggs (12pk)', sku: 'SKU-002', barcode: '0987654321', categoryId: 'c-1', costPrice: 2.5, sellingPrice: 4.5, stockQuantity: 30, minStockLevel: 5, createdAt: new Date().toISOString() },
    { id: 'p-3', name: 'Premium Coffee Beans', sku: 'SKU-003', barcode: '1122334455', categoryId: 'c-2', costPrice: 8.0, sellingPrice: 15.0, stockQuantity: 15, minStockLevel: 5, createdAt: new Date().toISOString() },
    { id: 'p-4', name: 'Bottled Water 500ml', sku: 'SKU-004', barcode: '6677889900', categoryId: 'c-2', costPrice: 0.2, sellingPrice: 1.0, stockQuantity: 100, minStockLevel: 20, createdAt: new Date().toISOString() },
  ],
  categories: [
    { id: 'c-1', name: 'Dairy & Eggs' },
    { id: 'c-2', name: 'Beverages' },
    { id: 'c-3', name: 'Snacks' }
  ],
  customers: [
    { id: 'cust-1', name: 'John Doe', phone: '555-0101', creditBalance: 0, createdAt: new Date().toISOString() },
    { id: 'cust-2', name: 'Jane Smith', phone: '555-0102', creditBalance: 25.5, createdAt: new Date().toISOString() }
  ],
  sales: [],
  expenses: [
    { id: 'e-1', title: 'Monthly Rent', amount: 1500, category: 'Utilities', createdAt: new Date().toISOString() }
  ],
  settings: {
    vatPercentage: 15,
    currency: '$',
    shopName: 'RetailFlow Pro'
  }
};

const DB_KEY = 'retailflow_db_v1';

export const getDb = (): AppState => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : INITIAL_STATE;
};

export const saveDb = (state: AppState) => {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
};

// SQL Schema Reference for Supabase Setup:
/**
-- SQL Schema (PostgreSQL)

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT CHECK (role IN ('ADMIN', 'CASHIER')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sku TEXT UNIQUE NOT NULL,
  barcode TEXT,
  category_id UUID REFERENCES categories(id),
  cost_price DECIMAL(10,2) NOT NULL,
  selling_price DECIMAL(10,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  min_stock_level INT NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT,
  credit_balance DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number TEXT UNIQUE NOT NULL,
  payment_type TEXT CHECK (payment_type IN ('CASH', 'CARD', 'CREDIT')),
  subtotal DECIMAL(10,2) NOT NULL,
  vat_amount DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  amount_paid DECIMAL(10,2) NOT NULL,
  change_amount DECIMAL(10,2) NOT NULL,
  customer_id UUID REFERENCES customers(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id UUID REFERENCES sales(id),
  product_id UUID REFERENCES products(id),
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
*/
