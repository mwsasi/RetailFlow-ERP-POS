
import React from 'react';
import { 
  BrainCircuit, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight, 
  Target, Zap, Sparkles, Truck, Package, Plus 
} from 'lucide-react';
import { useApp } from '../App';

const AIInsights: React.FC = () => {
  const { state } = useApp();

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <header className="flex items-center space-x-6">
        <div className="w-20 h-20 bg-indigo-600 text-white rounded-[32px] flex items-center justify-center shadow-2xl shadow-indigo-200">
          <BrainCircuit size={40} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">AI Forecaster</h1>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-2 flex items-center gap-2">
            <Sparkles size={14} className="text-indigo-500" /> Neural Engine Active • Processing 30D Velocity
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <div className="bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                   <Target size={24} className="text-indigo-600" /> 7-Day Revenue Prediction
                </h3>
                <div className="flex items-end gap-10">
                   <div>
                      <p className="text-6xl font-black text-indigo-600 tracking-tighter">$42,850</p>
                      <p className="text-xs font-bold text-slate-400 uppercase mt-4">Calculated from 254 data nodes</p>
                   </div>
                   <div className="flex-1 space-y-4 pb-4">
                      <div className="flex justify-between text-xs font-black uppercase text-slate-400">
                         <span>Probability Strength</span>
                         <span>94%</span>
                      </div>
                      <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-500 w-[94%] transition-all duration-1000" />
                      </div>
                   </div>
                </div>
              </div>
              <Sparkles className="absolute -right-10 -bottom-10 w-48 h-48 text-indigo-50 opacity-50 rotate-12" />
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-emerald-50 p-10 rounded-[48px] border border-emerald-100">
                 <div className="flex items-center gap-3 text-emerald-600 mb-6 font-black uppercase text-xs tracking-widest">
                    <TrendingUp size={20} /> Expansion Signal
                 </div>
                 <h4 className="text-2xl font-black text-slate-900 mb-4">Upside Momentum</h4>
                 <p className="text-sm text-slate-600 leading-relaxed font-medium">Coffee Beans (p-1) velocity has increased by 14% this week. Suggest increasing stock across all branches by 20% to avoid stockouts.</p>
              </div>
              <div className="bg-rose-50 p-10 rounded-[48px] border border-rose-100">
                 <div className="flex items-center gap-3 text-rose-600 mb-6 font-black uppercase text-xs tracking-widest">
                    <AlertTriangle size={20} /> At-Risk Product
                 </div>
                 <h4 className="text-2xl font-black text-slate-900 mb-4">Quantum Bottle Decay</h4>
                 <p className="text-sm text-slate-600 leading-relaxed font-medium">Water Bottle sales are showing a 7% decline. Neural forecast suggests delaying further procurement for 14 days.</p>
              </div>
           </div>
        </div>

        <div className="bg-slate-900 p-10 rounded-[50px] text-white shadow-2xl space-y-10">
           <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
              <Truck size={24} className="text-indigo-400" /> Smart Reorder Bot
           </h3>
           <div className="space-y-6">
              {state.forecasts.map(f => {
                const p = state.products.find(prod => prod.id === f.productId);
                return (
                  <div key={f.productId} className="bg-white/5 p-6 rounded-[32px] border border-white/5 group hover:bg-white/10 transition-all">
                     <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] font-black uppercase text-indigo-400 tracking-widest bg-indigo-500/10 px-3 py-1.5 rounded-full">{p?.sku}</span>
                        <Zap size={18} className="text-amber-400 animate-pulse" />
                     </div>
                     <p className="font-black text-lg mb-2 truncate">{p?.name}</p>
                     <div className="pt-4 border-t border-white/5 flex justify-between items-end">
                        <div>
                           <p className="text-[10px] font-bold text-slate-500 uppercase">Suggested Order</p>
                           <p className="text-2xl font-black">{f.suggestedReorder} Units</p>
                        </div>
                        <button className="bg-white text-slate-900 p-3 rounded-2xl hover:scale-110 transition-transform"><Plus size={20} /></button>
                     </div>
                  </div>
                );
              })}
           </div>
           <button className="w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-xl shadow-xl hover:bg-indigo-500 transition-all flex items-center justify-center gap-4">
              <Package size={24} /> Generate All Draft POs
           </button>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
