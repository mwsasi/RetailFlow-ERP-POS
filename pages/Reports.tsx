
import React, { useMemo } from 'react';
import { 
  Download, 
  Printer, 
  FileText, 
  TrendingUp, 
  CreditCard, 
  Banknote,
  Building2,
  PieChart as PieChartIcon
} from 'lucide-react';
import { useApp } from '../App';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';

const Reports: React.FC = () => {
  const { state, activeBranch } = useApp();
  const { sales, expenses, settings, branches } = state;

  const filteredSales = useMemo(() => {
    return activeBranch ? sales.filter(s => s.branchId === activeBranch.id) : sales;
  }, [sales, activeBranch]);

  const filteredExpenses = useMemo(() => {
    return activeBranch ? expenses.filter(e => e.branchId === activeBranch.id) : expenses;
  }, [expenses, activeBranch]);

  const summary = useMemo(() => {
    const totalSales = filteredSales.reduce((acc, s) => acc + s.totalAmount, 0);
    const totalVat = filteredSales.reduce((acc, s) => acc + s.vatAmount, 0);
    const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = totalSales - totalVat - totalExpenses;
    return { totalSales, totalVat, totalExpenses, netProfit };
  }, [filteredSales, filteredExpenses]);

  const branchContribution = useMemo(() => {
    return branches.map(b => ({
      name: b.name,
      value: sales.filter(s => s.branchId === b.id).reduce((acc, s) => acc + s.totalAmount, 0)
    })).filter(b => b.value > 0);
  }, [branches, sales]);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Intelligence Terminal</h1>
          <p className="text-slate-500 font-medium">
            {activeBranch ? `Financial performance for ${activeBranch.name}` : 'Network-wide revenue and profit reports'}
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-black text-sm hover:bg-slate-50 transition-all shadow-sm">
            <Download size={20} />
            <span>Full Data Export</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Network Revenue</p>
          <h3 className="text-3xl font-black text-slate-900">{settings.currency}{summary.totalSales.toFixed(0)}</h3>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Operational Costs</p>
          <h3 className="text-3xl font-black text-rose-500">{settings.currency}{summary.totalExpenses.toFixed(0)}</h3>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Net Profit</p>
          <h3 className="text-3xl font-black text-emerald-600">{settings.currency}{summary.netProfit.toFixed(0)}</h3>
        </div>
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Profit Margin</p>
          <h3 className="text-3xl font-black text-indigo-600">
            {summary.totalSales > 0 ? ((summary.netProfit / summary.totalSales) * 100).toFixed(1) : 0}%
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {!activeBranch && (
          <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <div className="flex items-center space-x-3 mb-10">
              <PieChartIcon className="text-indigo-600" />
              <h3 className="text-xl font-black text-slate-900">Revenue by Branch</h3>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={branchContribution} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                    {branchContribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-8 space-y-3">
              {branchContribution.map((b, i) => (
                <div key={b.name} className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                    <span className="text-sm font-bold text-slate-600">{b.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900">{settings.currency}{b.value.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`${activeBranch ? 'lg:col-span-3' : 'lg:col-span-2'} bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm`}>
           <div className="flex items-center justify-between mb-10">
              <div className="flex items-center space-x-3">
                <FileText className="text-indigo-600" />
                <h3 className="text-xl font-black text-slate-900">Live Transaction Stream</h3>
              </div>
              <button className="text-xs font-black text-indigo-600 uppercase tracking-widest">View All</button>
            </div>
            
            <div className="space-y-4">
              {filteredSales.slice(-6).reverse().map(sale => (
                <div key={sale.id} className="flex items-center justify-between p-5 rounded-3xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400">
                      {sale.paymentType === 'CASH' ? <Banknote /> : <CreditCard />}
                    </div>
                    <div>
                      <p className="font-black text-slate-900">{sale.invoiceNumber}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                        {new Date(sale.createdAt).toLocaleString()} • {branches.find(b => b.id === sale.branchId)?.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900">{settings.currency}{sale.totalAmount.toFixed(2)}</p>
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-[9px] font-black uppercase rounded-lg">{sale.paymentType}</span>
                  </div>
                </div>
              ))}
              {filteredSales.length === 0 && (
                <div className="py-20 text-center opacity-20"><TrendingUp size={64} className="mx-auto" /><p className="mt-4 font-black">No Sales Recorded</p></div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
