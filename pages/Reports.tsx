
import React, { useMemo } from 'react';
import { 
  BarChart2, 
  Download, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  Printer,
  FileText,
  TrendingUp,
  CreditCard,
  Banknote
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
  const { state } = useApp();
  const { sales, expenses, settings } = state;

  const summary = useMemo(() => {
    const totalSales = sales.reduce((acc, s) => acc + s.totalAmount, 0);
    const totalVat = sales.reduce((acc, s) => acc + s.vatAmount, 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = totalSales - totalVat - totalExpenses; // Simplified calculation

    return { totalSales, totalVat, totalExpenses, netProfit };
  }, [sales, expenses]);

  const paymentData = useMemo(() => {
    const counts = { CASH: 0, CARD: 0, CREDIT: 0 };
    sales.forEach(s => counts[s.paymentType]++);
    return [
      { name: 'Cash', value: counts.CASH, color: '#10b981' },
      { name: 'Card', value: counts.CARD, color: '#4f46e5' },
      { name: 'Credit', value: counts.CREDIT, color: '#f59e0b' }
    ];
  }, [sales]);

  const exportCSV = () => {
    const headers = ['Invoice', 'Date', 'Type', 'Subtotal', 'VAT', 'Discount', 'Total'];
    const rows = sales.map(s => [
      s.invoiceNumber,
      new Date(s.createdAt).toLocaleDateString(),
      s.paymentType,
      s.subtotal.toFixed(2),
      s.vatAmount.toFixed(2),
      s.discount.toFixed(2),
      s.totalAmount.toFixed(2)
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `sales-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Financial Reports</h1>
          <p className="text-slate-500">Comprehensive analysis of your shop performance.</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={exportCSV}
            className="flex items-center space-x-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-50 transition-all"
          >
            <Download size={20} />
            <span>Export CSV</span>
          </button>
          <button className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
            <Printer size={20} />
            <span>Print Report</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">Gross Sales</p>
            <h3 className="text-3xl font-black text-slate-900">{settings.currency}{summary.totalSales.toFixed(2)}</h3>
            <div className="mt-6 flex items-center text-emerald-600 font-black text-xs">
              <ArrowUpRight size={14} className="mr-1" /> +14.2% Growth
            </div>
          </div>
          <TrendingUp className="absolute -right-4 -bottom-4 w-32 h-32 text-slate-50 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">Total VAT</p>
          <h3 className="text-3xl font-black text-indigo-600">{settings.currency}{summary.totalVat.toFixed(2)}</h3>
          <p className="mt-6 text-xs text-slate-400 font-medium">Collected tax for period</p>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">Net Profit</p>
          <h3 className="text-3xl font-black text-emerald-600">{settings.currency}{summary.netProfit.toFixed(2)}</h3>
          <div className="mt-6 flex items-center text-emerald-600 font-black text-xs">
            After expenses & tax
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">Avg Transaction</p>
          <h3 className="text-3xl font-black text-slate-900">{settings.currency}{(summary.totalSales / (sales.length || 1)).toFixed(2)}</h3>
          <p className="mt-6 text-xs text-slate-400 font-medium">Based on {sales.length} orders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-900">Recent Sales History</h3>
            <div className="p-2 bg-slate-50 rounded-xl"><FileText size={20} className="text-slate-400" /></div>
          </div>
          
          <div className="space-y-6">
            {sales.slice(-5).reverse().map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl ${sale.paymentType === 'CASH' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    {sale.paymentType === 'CASH' ? <Banknote size={20} /> : <CreditCard size={20} />}
                  </div>
                  <div>
                    <p className="font-black text-slate-900">{sale.invoiceNumber}</p>
                    <p className="text-xs text-slate-400 font-bold">{new Date(sale.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-slate-900">{settings.currency}{sale.totalAmount.toFixed(2)}</p>
                  <p className="text-[10px] font-black uppercase text-indigo-500">{sale.paymentType}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-10">Payment Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-10 space-y-4">
            {paymentData.map(data => (
              <div key={data.name} className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
                  <span className="font-bold text-slate-600">{data.name}</span>
                </div>
                <span className="font-black text-slate-900">{data.value} Orders</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
