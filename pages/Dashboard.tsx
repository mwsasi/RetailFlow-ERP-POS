
import React, { useMemo } from 'react';
import { 
  DollarSign, ShoppingCart, TrendingUp, Building2, BrainCircuit, ChevronRight, ArrowUpRight 
} from 'lucide-react';
import { useApp } from '../App';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const Dashboard: React.FC = () => {
  const { state, activeBranch } = useApp();

  const filteredSales = useMemo(() => 
    activeBranch ? state.sales.filter(s => s.branchId === activeBranch.id) : state.sales
  , [state.sales, activeBranch]);

  const revenue = filteredSales.reduce((acc, s) => acc + s.totalAmount, 0);

  const branchStats = useMemo(() => state.branches.map(b => ({
    name: b.name,
    sales: state.sales.filter(s => s.branchId === b.id).reduce((acc, s) => acc + s.totalAmount, 0)
  })), [state.branches, state.sales]);

  const chartData = [
    { name: 'Mon', rev: 4000 },
    { name: 'Tue', rev: 3000 },
    { name: 'Wed', rev: 2000 },
    { name: 'Thu', rev: 2780 },
    { name: 'Fri', rev: 1890 },
    { name: 'Sat', rev: 2390 },
    { name: 'Sun', rev: 3490 },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Enterprise Intelligence</h1>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">
            {activeBranch ? `Reporting: ${activeBranch.name}` : 'Consolidated Global View'}
          </p>
        </div>
        <div className="flex bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
          <div className="px-4 py-1 text-center border-r border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase">Status</p>
            <p className="text-sm font-black text-emerald-600">Active Node</p>
          </div>
          <div className="px-4 py-1 text-center">
             <p className="text-[10px] font-black text-slate-400 uppercase">Region</p>
             <p className="text-sm font-black text-slate-900">Global Cloud</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl group">
           <p className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-2">Network Revenue</p>
           <h3 className="text-4xl font-black tracking-tighter">${revenue.toLocaleString()}</h3>
           <div className="mt-6 flex items-center text-emerald-400 font-black text-xs">
              <ArrowUpRight size={14} className="mr-1" /> 12.5% vs Last Period
           </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Branch Nodes</p>
           <h3 className="text-4xl font-black text-slate-900">{state.branches.length}</h3>
           <p className="mt-6 text-slate-400 text-xs font-bold uppercase">All Systems Nominal</p>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Predicted GMV</p>
           <h3 className="text-4xl font-black text-indigo-600">$42.8k</h3>
           <div className="mt-6 flex items-center text-indigo-500 font-black text-xs bg-indigo-50 px-2 py-1 rounded-lg w-fit">
              <BrainCircuit size={14} className="mr-2" /> AI Confidence: 94%
           </div>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
           <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Live Terminal Orders</p>
           <h3 className="text-4xl font-black text-slate-900">{filteredSales.length}</h3>
           <p className="mt-6 text-slate-400 text-xs font-bold uppercase">Average Check: $84.2</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm">
           <div className="flex items-center justify-between mb-10">
              <h3 className="text-2xl font-black tracking-tight text-slate-900">Revenue Velocity</h3>
              <div className="flex gap-2">
                 {['7D', '30D', '1Y'].map(t => <button key={t} className="px-4 py-2 bg-slate-50 rounded-xl text-[10px] font-black text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all">{t}</button>)}
              </div>
           </div>
           <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: '900'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                  <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="rev" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-10 rounded-[50px] border border-slate-100 shadow-sm">
           <h3 className="text-2xl font-black text-slate-900 mb-10">Node Comparison</h3>
           <div className="space-y-6">
              {branchStats.map(b => (
                <div key={b.name} className="flex flex-col space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-black text-slate-900">{b.name}</span>
                    <span className="font-black text-indigo-600">${b.sales.toLocaleString()}</span>
                  </div>
                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                      style={{ width: `${(b.sales / (revenue || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {state.branches.length === 0 && <p className="text-center py-20 text-slate-300 font-bold uppercase tracking-widest italic">No Nodes Active</p>}
           </div>
           <button className="w-full mt-10 py-5 bg-slate-900 text-white rounded-[28px] font-black text-sm uppercase tracking-widest shadow-xl hover:bg-indigo-600 transition-all flex items-center justify-center group">
              View Node Logistics <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
