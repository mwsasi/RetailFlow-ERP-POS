
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingCart, Package, Users, TrendingUp, LogOut, X, Wallet, 
  Building2, Truck, Database, ShieldCheck, BrainCircuit, CreditCard, Settings
} from 'lucide-react';
import { getDb, saveDb } from './db';
import { AppState, User, Role, Branch, Company, SubscriptionPlan } from './types';

// Pages
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Backup from './pages/Backup';
import AIInsights from './pages/AIInsights';
import Billing from './pages/Billing';

interface AppContextType {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
  activeBranch: Branch | null;
  setActiveBranchId: (id: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, activeBranch, setActiveBranchId, logout } = useApp();
  const location = useLocation();

  const navItems = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Cloud Dash', roles: [Role.OWNER, Role.MANAGER] },
    { to: '/pos', icon: <ShoppingCart size={20} />, label: 'POS Terminal', roles: [Role.OWNER, Role.MANAGER, Role.CASHIER] },
    { to: '/ai', icon: <BrainCircuit size={20} />, label: 'AI Forecast', roles: [Role.OWNER], plan: SubscriptionPlan.PRO },
    { to: '/inventory', icon: <Package size={20} />, label: 'Inventory', roles: [Role.OWNER, Role.MANAGER] },
    { to: '/suppliers', icon: <Truck size={20} />, label: 'Supply Chain', roles: [Role.OWNER] },
    { to: '/billing', icon: <CreditCard size={20} />, label: 'Billing', roles: [Role.OWNER] },
    { to: '/backup', icon: <Database size={20} />, label: 'Vault', roles: [Role.OWNER] },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900 border-r border-slate-800 p-6 sticky top-0 h-screen text-white">
        <div className="flex items-center space-x-3 mb-10 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl">RF</div>
          <div>
            <h1 className="text-lg font-black tracking-tight leading-none">RetailFlow</h1>
            <p className="text-[10px] text-indigo-400 font-bold uppercase mt-1 tracking-widest">SaaS Enterprise</p>
          </div>
        </div>

        {state.user?.role === Role.OWNER && (
          <div className="mb-8 px-2">
            <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2 block">Active Scope</label>
            <select 
              className="w-full bg-slate-800 border-none rounded-xl p-3 text-xs font-bold outline-none ring-1 ring-white/10"
              value={activeBranch?.id || ''}
              onChange={(e) => setActiveBranchId(e.target.value)}
            >
              <option value="">Global View (All)</option>
              {state.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        )}

        <nav className="flex-1 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center space-x-3 p-3 rounded-xl transition-all ${
                location.pathname === item.to ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-bold text-sm">{item.label}</span>
              {item.plan === SubscriptionPlan.PRO && (
                <span className="text-[8px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded font-black">PRO</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-indigo-400 border border-white/5">
              {state.user?.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black truncate">{state.user?.name}</p>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">{state.user?.role}</p>
            </div>
          </div>
          <button onClick={logout} className="w-full flex items-center justify-center space-x-2 p-3 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors font-bold text-xs border border-rose-500/20">
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 lg:p-10 max-w-[1600px] mx-auto w-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(getDb());
  const [activeBranchId, setActiveBranchId] = useState<string>('');

  useEffect(() => {
    saveDb(state);
  }, [state]);

  const activeBranch = useMemo(() => 
    state.branches.find(b => b.id === activeBranchId) || null
  , [state.branches, activeBranchId]);

  if (!state.user) return (
    <div className="h-screen bg-slate-900 flex items-center justify-center text-white p-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-4xl font-black mb-10">RetailFlow <span className="text-indigo-500">Cloud</span></h1>
        <button 
          onClick={() => window.location.reload()} 
          className="bg-indigo-600 w-full py-4 rounded-2xl font-black text-xl shadow-2xl hover:bg-indigo-500 transition-all"
        >
          Authenticate Company
        </button>
      </div>
    </div>
  );

  return (
    <AppContext.Provider value={{ state, setState, activeBranch, setActiveBranchId, logout: () => setState(s => ({ ...s, user: null })) }}>
      <HashRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pos" element={<POS />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/ai" element={<AIInsights />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/backup" element={<Backup />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AppLayout>
      </HashRouter>
    </AppContext.Provider>
  );
};

export default App;
