
import { AppState, Role, SubscriptionPlan } from './types';

const INITIAL_STATE: AppState = {
  company: {
    id: 'comp-101',
    name: 'Nexus Retail Group',
    ownerEmail: 'ceo@nexus.io',
    plan: SubscriptionPlan.PRO,
    status: 'ACTIVE'
  },
  user: {
    id: 'u-1',
    companyId: 'comp-101',
    name: 'Alex Rivera',
    email: 'ceo@nexus.io',
    role: Role.OWNER,
    created_at: new Date().toISOString()
  },
  branches: [
    { id: 'b-1', companyId: 'comp-101', name: 'Downtown flagship', location: 'NYC Terminal 1', phone: '555-0100', isMainBranch: true },
    { id: 'b-2', companyId: 'comp-101', name: 'Brooklyn Hub', location: 'Flatbush Ave', phone: '555-0200', isMainBranch: false }
  ],
  products: [
    { id: 'p-1', companyId: 'comp-101', name: 'Cloud-Sync Espresso Beans', sku: 'EXP-99', barcode: '880123', categoryId: 'c-1', costPrice: 15, sellingPrice: 32 },
    { id: 'p-2', companyId: 'comp-101', name: 'Quantum Water Bottle', sku: 'QNT-01', barcode: '880456', categoryId: 'c-2', costPrice: 5, sellingPrice: 18 }
  ],
  branchInventory: [
    { companyId: 'comp-101', branchId: 'b-1', productId: 'p-1', quantity: 45, minStockLevel: 20, avgDailySales: 4.2 },
    { companyId: 'comp-101', branchId: 'b-2', productId: 'p-1', quantity: 12, minStockLevel: 15, avgDailySales: 2.8 }
  ],
  categories: [
    { id: 'c-1', name: 'Beverages' },
    { id: 'c-2', name: 'Hardware' }
  ],
  customers: [],
  sales: [],
  purchaseOrders: [],
  auditLogs: [],
  forecasts: [
    { productId: 'p-1', predictedSales7Days: 32, confidenceScore: 0.94, suggestedReorder: 50, riskLevel: 'LOW' }
  ],
  settings: {
    vatPercentage: 15,
    currency: 'USD'
  },
  isOnline: navigator.onLine,
  expenses: [],
  suppliers: [
    { id: 's-1', companyId: 'comp-101', name: 'Global Beans Co.', email: 'orders@globalbeans.com', phone: '555-9000', address: '123 Harbor Way' }
  ]
};

const DB_KEY = 'retailflow_saas_v1';

export const getDb = (): AppState => {
  const data = localStorage.getItem(DB_KEY);
  if (!data) return INITIAL_STATE;
  try {
    const parsed = JSON.parse(data);
    // Ensure all required fields from INITIAL_STATE are present for new updates
    return {
      ...INITIAL_STATE,
      ...parsed,
      settings: { ...INITIAL_STATE.settings, ...parsed.settings }
    };
  } catch {
    return INITIAL_STATE;
  }
};

export const saveDb = (state: AppState) => {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
};
