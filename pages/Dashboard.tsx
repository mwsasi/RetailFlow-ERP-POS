
import React, { useMemo } from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight,
  CreditCard,
  History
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
  AreaChart, 
  Area,
  Cell
} from 'recharts';

const StatCard: React.FC<{ 
  title: string; 
  value: string; 
  subValue: string; 
  icon: React.ReactNode; 
  trend?: 'up' | 'down';
  trendValue?: string;
  color: 'indigo' | 'emerald' | 'amber' | 'rose' 
}> = ({ title, value, subValue, icon, trend, trendValue, color }) => {
  const colorClasses = {
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${
            trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
          }`}>
            {trend === 'up' ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
            {trendValue}
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mb-1">{value}</h3>
        <p className="text-xs text-slate-400 font-medium">{subValue}</p>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { state } = useApp();
  const { sales, products, expenses, settings } = state;

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.createdAt.startsWith(today));
    
    const totalTodayAmount = todaySales.reduce((acc, s) => acc + s.totalAmount, 0);
    const cashSales = todaySales.filter(s => s.paymentType === 'CASH').reduce((acc, s) => acc + s.totalAmount, 0);
    const cardSales = todaySales.filter(s => s.paymentType === 'CARD').reduce((acc, s) => acc + s.totalAmount, 0);
    
    const lowStockCount = products.filter(p => p.stockQuantity <= p.minStockLevel).length;
    
    return {
      totalToday: totalTodayAmount,
      cashSales,
      cardSales,
      totalProducts: products.length,
      lowStockCount
    };
  }, [sales, products]);

  // Mock data for charts - in production this would be calculated from real sales history
  const chartData = [
    { name: 'Mon', revenue: 1200, orders: 45 },
    { name: 'Tue', revenue: 900, orders: 32 },
    { name: 'Wed', revenue: 1800, orders: 58 },
    { name: 'Thu', revenue: 1400, orders: 50 },
    { name: 'Fri', revenue: 2100, orders: 72 },
    { name: 'Sat', revenue: 2800, orders: 95 },
    { name: 'Sun', revenue: 2400, orders: 82 },
  ];

  const topSellingProducts = useMemo(() => {
    const counts: Record<string, { name: string; sold: number; revenue: number }> = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!counts[item.productId]) {
          counts[item.productId] = { name: item.productName, sold: 0, revenue: 0 };
        }
        counts[item.productId].sold += item.quantity;
        counts[item.productId].revenue += (item.quantity * item.price);
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5);
  }, [sales]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center space-x-3 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><History size={18} /></div>
          <span className="text-sm font-semibold text-slate-700 pr-2">
            Last update: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Today's Sales" 
          value={`${settings.currency}${stats.totalToday.toFixed(2)}`} 
          subValue={`${sales.filter(s => s.createdAt.startsWith(new Date().toISOString().split('T')[0])).length} total orders`}
          icon={<DollarSign size={24} />} 
          trend="up" 
          trendValue="12.5%" 
          color="indigo"
        />
        <StatCard 
          title="Cash vs Card" 
          value={`${settings.currency}${stats.cashSales.toFixed(2)}`} 
          subValue={`vs ${settings.currency}${stats.cardSales.toFixed(2)} Card`}
          icon={<CreditCard size={24} />} 
          color="emerald"
        />
        <StatCard 
          title="Total Products" 
          value={stats.totalProducts.toString()} 
          subValue={`${state.categories.length} categories active`}
          icon={<Package size={24} />} 
          color="amber"
        />
        <StatCard 
          title="Low Stock Alert" 
          value={stats.lowStockCount.toString()} 
          subValue="Items below threshold"
          icon={<AlertTriangle size={24} />} 
          trend={stats.lowStockCount > 0 ? 'down' : 'up'}
          trendValue={stats.lowStockCount > 0 ? 'Critical' : 'Healthy'}
          color="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900">Weekly Revenue Analysis</h3>
            <select className="bg-slate-50 border border-slate-200 text-sm rounded-lg px-3 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#4f46e5', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Top Selling Products</h3>
          <div className="space-y-5">
            {topSellingProducts.length > 0 ? topSellingProducts.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between group">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center font-bold text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                    {idx + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-400">{p.sold} units sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-indigo-600">{settings.currency}{p.revenue.toFixed(2)}</p>
                  <div className="w-16 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full rounded-full" 
                      style={{ width: `${Math.min(100, (p.sold / topSellingProducts[0].sold) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-10">
                <p className="text-slate-400 text-sm">No sales data yet.</p>
              </div>
            )}
          </div>
          <button className="w-full mt-8 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors">
            View Full Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
