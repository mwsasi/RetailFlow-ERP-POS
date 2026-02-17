
import React, { useState } from 'react';
/* Added missing Trash2 icon to imports */
import { Truck, Plus, Package, Calendar, MoreVertical, X, CheckCircle2, ShoppingBag, ArrowUpRight, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../App';
import { Supplier, PurchaseOrder, POStatus } from '../types';

const Suppliers: React.FC = () => {
  const { state, setState, activeBranch } = useApp();
  const [activeTab, setActiveTab] = useState<'suppliers' | 'orders'>('orders');
  const [isPOModalOpen, setIsPOModalOpen] = useState(false);
  const [newPO, setNewPO] = useState({ supplierId: '', items: [{ productId: '', quantity: 1, costPrice: 0 }] });

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    const po: PurchaseOrder = {
      id: `PO-${Date.now().toString().slice(-6)}`,
      supplierId: newPO.supplierId,
      branchId: activeBranch.id,
      status: POStatus.PENDING,
      totalAmount: newPO.items.reduce((acc, i) => acc + (i.quantity * i.costPrice), 0),
      items: newPO.items,
      createdAt: new Date().toISOString()
    };
    setState(s => ({ ...s, purchaseOrders: [po, ...s.purchaseOrders] }));
    setIsPOModalOpen(false);
  };

  const receiveStock = (poId: string) => {
    const po = state.purchaseOrders.find(o => o.id === poId);
    if (!po || po.status === POStatus.RECEIVED) return;

    setState(prev => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map(o => o.id === poId ? { ...o, status: POStatus.RECEIVED } : o),
      branchInventory: prev.branchInventory.map(inv => {
        const poItem = po.items.find(i => i.productId === inv.productId && inv.branchId === po.branchId);
        return poItem ? { ...inv, quantity: inv.quantity + poItem.quantity } : inv;
      }),
      auditLogs: [{
        id: Math.random().toString(36),
        userId: prev.user?.id || 'sys',
        action: 'STOCK_RECEIVED',
        details: `PO ${poId} received at ${activeBranch.name}`,
        timestamp: new Date().toISOString()
      }, ...prev.auditLogs]
    }));
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Supply Chain</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs mt-2">Inventory Procurement Logistics</p>
        </div>
        <button 
          onClick={() => setIsPOModalOpen(true)} 
          className="bg-indigo-600 text-white px-10 py-4 rounded-[32px] font-black shadow-2xl hover:bg-indigo-700 transition-all flex items-center gap-4 text-lg"
        >
          <Plus size={24} /> Generate PO
        </button>
      </header>

      <div className="flex gap-2 p-1.5 bg-slate-100 rounded-[28px] w-fit">
        <button onClick={() => setActiveTab('orders')} className={`flex items-center gap-2 px-8 py-3 rounded-[24px] font-black text-sm transition-all ${activeTab === 'orders' ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-500/10' : 'text-slate-500'}`}>
          <ShoppingBag size={18}/> Purchase Orders
        </button>
        <button onClick={() => setActiveTab('suppliers')} className={`flex items-center gap-2 px-8 py-3 rounded-[24px] font-black text-sm transition-all ${activeTab === 'suppliers' ? 'bg-white text-indigo-600 shadow-xl shadow-indigo-500/10' : 'text-slate-500'}`}>
          <Truck size={18}/> Suppliers
        </button>
      </div>

      {activeTab === 'orders' ? (
        <div className="bg-white rounded-[56px] border border-slate-100 shadow-sm overflow-hidden">
           <table className="w-full text-left">
             <thead>
               <tr className="bg-slate-50 border-b border-slate-100 font-black text-xs text-slate-400 uppercase tracking-widest">
                 <th className="px-10 py-8">Order ID</th>
                 <th className="px-10 py-8">Vendor</th>
                 <th className="px-10 py-8">Value</th>
                 <th className="px-10 py-8">Status</th>
                 <th className="px-10 py-8 text-right">Terminal Ops</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-slate-50">
               {state.purchaseOrders.map(po => (
                 <tr key={po.id} className="hover:bg-slate-50/50 transition-colors group">
                   <td className="px-10 py-8">
                      <p className="font-black text-slate-900">#{po.id}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{new Date(po.createdAt).toLocaleDateString()}</p>
                   </td>
                   <td className="px-10 py-8">
                      <p className="font-black text-slate-700">{state.suppliers.find(s => s.id === po.supplierId)?.name}</p>
                   </td>
                   <td className="px-10 py-8 font-black text-indigo-600 text-lg">
                      {state.settings.currency}{po.totalAmount.toLocaleString()}
                   </td>
                   <td className="px-10 py-8">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${po.status === POStatus.RECEIVED ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                        {po.status}
                      </span>
                   </td>
                   <td className="px-10 py-8 text-right">
                     {po.status === POStatus.PENDING ? (
                       <button 
                         onClick={() => receiveStock(po.id)} 
                         className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-600 transition-all flex items-center gap-2 ml-auto"
                       >
                         <CheckCircle2 size={14}/> Mark Received
                       </button>
                     ) : (
                       <div className="flex items-center justify-end gap-2 text-emerald-600 font-black text-[10px] uppercase">
                          <ShieldCheck size={16}/> Stock Merged
                       </div>
                     )}
                   </td>
                 </tr>
               ))}
               {state.purchaseOrders.length === 0 && (
                 <tr>
                   <td colSpan={5} className="py-32 text-center opacity-10">
                      <ShoppingBag size={120} className="mx-auto mb-6" />
                      <p className="font-black text-2xl uppercase tracking-[0.2em]">No Purchase Records</p>
                   </td>
                 </tr>
               )}
             </tbody>
           </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {state.suppliers.map(s => (
             <div key={s.id} className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm hover:border-indigo-300 transition-all relative group">
                <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[28px] flex items-center justify-center mb-8 shadow-inner"><Truck size={40}/></div>
                <h3 className="text-2xl font-black text-slate-900 mb-2">{s.name}</h3>
                <p className="text-sm text-slate-400 font-bold mb-8 uppercase tracking-tighter">{s.email} • {s.phone}</p>
                <div className="flex items-center text-slate-500 font-medium mb-10 text-xs">
                   <p className="line-clamp-1">{s.address}</p>
                </div>
                <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Global Sourcing</span>
                      <span className="text-sm font-black text-indigo-600">Premium Partner</span>
                   </div>
                   <button className="p-4 bg-slate-50 text-slate-300 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                      <ArrowUpRight size={24} />
                   </button>
                </div>
             </div>
           ))}
        </div>
      )}

      {isPOModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-2xl">
           <div className="bg-white w-full max-w-2xl rounded-[60px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-500">
              <div className="p-10 bg-indigo-600 text-white flex justify-between items-center">
                 <div>
                    <h2 className="text-3xl font-black tracking-tighter">New Purchase Requisition</h2>
                    <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-1">Inventory Management Protocol</p>
                 </div>
                 <button onClick={() => setIsPOModalOpen(false)} className="hover:bg-white/20 p-3 rounded-2xl transition-colors"><X size={32}/></button>
              </div>
              <form onSubmit={handleCreatePO} className="p-12 space-y-8">
                 <div className="space-y-4">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-4">Authorized Supplier</label>
                    <select 
                      required 
                      className="w-full px-8 py-5 bg-slate-50 border-4 border-slate-100 rounded-[32px] font-black text-lg outline-none focus:border-indigo-600 appearance-none" 
                      value={newPO.supplierId} 
                      onChange={e => setNewPO({...newPO, supplierId: e.target.value})}
                    >
                      <option value="">Search Network Vendors...</option>
                      {state.suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                 </div>
                 
                 <div className="space-y-6">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-4">Procurement Items</label>
                    {newPO.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4 items-center">
                        <select 
                          className="flex-1 px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold" 
                          value={item.productId} 
                          onChange={e => {
                            const items = [...newPO.items]; 
                            items[idx].productId = e.target.value; 
                            const p = state.products.find(pr => pr.id === e.target.value);
                            if(p) items[idx].costPrice = p.costPrice;
                            setNewPO({...newPO, items});
                          }}
                        >
                          <option value="">Select SKU...</option>
                          {state.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <input 
                          type="number" 
                          placeholder="Qty" 
                          className="w-24 px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl font-black text-center" 
                          value={item.quantity} 
                          onChange={e => {
                             const items = [...newPO.items]; 
                             items[idx].quantity = Number(e.target.value); 
                             setNewPO({...newPO, items});
                          }} 
                        />
                        <button 
                          type="button"
                          onClick={() => setNewPO(prev => ({...prev, items: prev.items.filter((_, i) => i !== idx)}))}
                          className="text-rose-500 hover:bg-rose-50 p-3 rounded-xl transition-colors"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                    <button 
                      type="button" 
                      onClick={() => setNewPO(prev => ({...prev, items: [...prev.items, { productId: '', quantity: 1, costPrice: 0 }]}))}
                      className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline px-4"
                    >
                      + Add Additional SKU
                    </button>
                 </div>

                 <button 
                   type="submit" 
                   className="w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl shadow-2xl hover:bg-indigo-700 transition-all mt-6"
                 >
                   Authorize Procurement
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
