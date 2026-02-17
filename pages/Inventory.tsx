
import React, { useState, useMemo } from 'react';
import { Package, Search, Plus, TrendingUp, AlertTriangle, Truck, Layers, ChevronRight, BrainCircuit } from 'lucide-react';
import { useApp } from '../App';

const Inventory: React.FC = () => {
  const { state, setState, activeBranch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const inventoryView = useMemo(() => {
    return state.products.map(p => {
      const globalStock = state.branchInventory.filter(inv => inv.productId === p.id).reduce((acc, i) => acc + i.quantity, 0);
      const branchStock = activeBranch ? (state.branchInventory.find(inv => inv.productId === p.id && inv.branchId === activeBranch.id)?.quantity || 0) : null;
      const forecast = state.forecasts.find(f => f.productId === p.id);
      
      return { ...p, globalStock, branchStock, forecast };
    });
  }, [state.products, state.branchInventory, activeBranch, state.forecasts]);

  const filtered = inventoryView.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Stock Logistics</h1>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">
            {activeBranch ? `Managing: ${activeBranch.name}` : 'Enterprise Global Catalog'}
          </p>
        </div>
        <div className="flex gap-4">
           <button className="bg-white border border-slate-200 text-slate-600 px-8 py-4 rounded-[28px] font-black flex items-center gap-3 hover:bg-slate-50 transition-all">
             <Layers size={20} /> Categories
           </button>
           <button className="bg-indigo-600 text-white px-8 py-4 rounded-[28px] font-black flex items-center gap-3 shadow-xl hover:bg-indigo-500 transition-all">
             <Plus size={20} /> Register Product
           </button>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Query Enterprise SKU Cloud..."
          className="w-full pl-16 pr-6 py-5 bg-white border border-slate-200 rounded-[32px] outline-none font-black text-lg focus:ring-4 focus:ring-indigo-100"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-[56px] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 font-black text-xs text-slate-400 uppercase tracking-widest">
              <th className="px-10 py-8">Product Master</th>
              <th className="px-10 py-8 text-center">{activeBranch ? 'Local Qty' : 'Global Qty'}</th>
              <th className="px-10 py-8">AI Forecast (7D)</th>
              <th className="px-10 py-8">Stock Safety</th>
              <th className="px-10 py-8 text-right">Replenish</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 font-bold text-sm">
            {filtered.map(item => (
              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-10 py-8">
                  <p className="font-black text-slate-900 text-lg">{item.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">{item.sku}</p>
                </td>
                <td className="px-10 py-8 text-center">
                   <div className="inline-block px-4 py-2 bg-slate-50 rounded-2xl font-black text-lg">
                      {activeBranch ? item.branchStock : item.globalStock}
                   </div>
                </td>
                <td className="px-10 py-8">
                   {item.forecast ? (
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center"><BrainCircuit size={18}/></div>
                        <div>
                           <p className="text-indigo-600 font-black">~{item.forecast.predictedSales7Days} Sold</p>
                           <p className="text-[10px] text-slate-400 uppercase">94% Precision</p>
                        </div>
                     </div>
                   ) : <span className="text-slate-300 italic">No Data</span>}
                </td>
                <td className="px-10 py-8">
                   {(item.branchStock || item.globalStock) < 20 ? (
                     <span className="flex items-center gap-2 text-rose-500 bg-rose-50 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest w-fit border border-rose-100">
                        <AlertTriangle size={14}/> Critical
                     </span>
                   ) : (
                     <span className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest w-fit border border-emerald-100">
                        <ShieldCheck size={14}/> Stable
                     </span>
                   )}
                </td>
                <td className="px-10 py-8 text-right">
                   <button className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm group-hover:scale-110">
                      <Truck size={20} />
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ShieldCheck = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    <path d="m9 12 2 2 4-4"></path>
  </svg>
);

export default Inventory;
