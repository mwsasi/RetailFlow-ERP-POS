
import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  UserCircle2, 
  Phone, 
  History, 
  ArrowUpRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { useApp } from '../App';
import { Customer } from '../types';

const Customers: React.FC = () => {
  const { state, setState } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = state.customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  const getCustomerPurchaseStats = (customerId: string) => {
    const customerSales = state.sales.filter(s => s.customerId === customerId);
    const totalSpent = customerSales.reduce((acc, s) => acc + s.totalAmount, 0);
    return {
      count: customerSales.length,
      totalSpent
    };
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Database</h1>
          <p className="text-slate-500">Track purchase history and manage customer credits.</p>
        </div>
        <button className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
          <Plus size={20} />
          <span>New Customer</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium mb-1">Total Customers</p>
          <h3 className="text-2xl font-black text-slate-900">{state.customers.length}</h3>
          <div className="mt-4 flex items-center text-xs text-emerald-600 font-bold bg-emerald-50 w-fit px-2 py-1 rounded-lg">
            <ArrowUpRight size={12} className="mr-1" /> 8% this month
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 text-sm font-medium mb-1">Total Receivables</p>
          <h3 className="text-2xl font-black text-rose-600">
            {state.settings.currency}{state.customers.reduce((acc, c) => acc + c.creditBalance, 0).toFixed(2)}
          </h3>
          <p className="mt-4 text-xs text-slate-400 font-medium">Customer store credit</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or phone..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
          {filteredCustomers.map(customer => {
            const stats = getCustomerPurchaseStats(customer.id);
            return (
              <div key={customer.id} className="bg-white border border-slate-100 p-6 rounded-[32px] hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50/50 transition-all group">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-[20px] flex items-center justify-center font-black text-xl group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-black text-slate-800 text-lg leading-tight">{customer.name}</h3>
                      <div className="flex items-center text-slate-400 text-sm mt-1">
                        <Phone size={14} className="mr-1" />
                        {customer.phone}
                      </div>
                    </div>
                  </div>
                  <button className="p-2 text-slate-300 hover:text-indigo-600 transition-colors">
                    <ArrowUpRight size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Orders</p>
                    <p className="text-lg font-black text-slate-900">{stats.count}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider mb-1">Total Spent</p>
                    <p className="text-lg font-black text-indigo-600">{state.settings.currency}{stats.totalSpent.toFixed(2)}</p>
                  </div>
                </div>

                {customer.creditBalance > 0 && (
                  <div className="mt-4 p-4 bg-rose-50 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center text-rose-600 space-x-2">
                      <CreditCard size={18} />
                      <span className="text-sm font-bold">Outstanding Credit</span>
                    </div>
                    <span className="text-lg font-black text-rose-600">{state.settings.currency}{customer.creditBalance.toFixed(2)}</span>
                  </div>
                )}

                <div className="mt-6 flex space-x-2">
                  <button className="flex-1 py-3 text-sm font-bold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center">
                    <History size={16} className="mr-2" />
                    History
                  </button>
                  <button className="flex-1 py-3 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors flex items-center justify-center">
                    <ShieldCheck size={16} className="mr-2" />
                    Rewards
                  </button>
                </div>
              </div>
            );
          })}
          
          {filteredCustomers.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <Users size={64} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-500 font-medium">No customers matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Customers;
