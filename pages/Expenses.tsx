
import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Wallet, 
  TrendingDown, 
  Calendar,
  X,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import { useApp } from '../App';
import { Expense } from '../types';

const Expenses: React.FC = () => {
  const { state, setState } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', amount: 0, category: 'General' });

  const filteredExpenses = state.expenses.filter(e => 
    e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      createdAt: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      expenses: [...prev.expenses, newExpense]
    }));
    setIsModalOpen(false);
    setFormData({ title: '', amount: 0, category: 'General' });
  };

  const removeExpense = (id: string) => {
    if (confirm('Delete this expense?')) {
      setState(prev => ({
        ...prev,
        expenses: prev.expenses.filter(e => e.id !== id)
      }));
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shop Expenses</h1>
          <p className="text-slate-500">Track your utility bills, salaries, and maintenance costs.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
        >
          <Plus size={20} />
          <span>Add Expense</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl"><TrendingDown size={24} /></div>
            <p className="text-slate-500 text-sm font-medium">Monthly Expenses</p>
          </div>
          <h3 className="text-3xl font-black text-slate-900">{state.settings.currency}{totalExpenses.toFixed(2)}</h3>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Wallet size={24} /></div>
            <p className="text-slate-500 text-sm font-medium">Largest Category</p>
          </div>
          <h3 className="text-2xl font-black text-slate-900">Rent & Utilities</h3>
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search expenses..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center space-x-2 px-4 py-3 border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 transition-colors">
            <Filter size={18} />
            <span>Filter By Date</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Title</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                <th className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredExpenses.map(expense => (
                <tr key={expense.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center text-slate-500 font-medium">
                      <Calendar size={14} className="mr-2" />
                      {new Date(expense.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-8 py-5 font-bold text-slate-900">{expense.title}</td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 text-[10px] font-black uppercase rounded-lg">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right font-black text-rose-500">
                    -{state.settings.currency}{expense.amount.toFixed(2)}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => removeExpense(expense.id)}
                      className="p-2 text-slate-300 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <Wallet size={48} className="mx-auto text-slate-100 mb-4" />
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No expenses found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 bg-rose-500 text-white flex justify-between items-center">
              <h2 className="text-2xl font-black">Record Expense</h2>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/20 p-2 rounded-2xl transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Expense Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Monthly Electricity Bill"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-rose-100 transition-all font-medium"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Amount</label>
                  <input
                    required
                    type="number"
                    placeholder="0.00"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-rose-100 transition-all font-black text-rose-500"
                    value={formData.amount || ''}
                    onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                  <select
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-rose-100 transition-all font-bold"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option>Utilities</option>
                    <option>Rent</option>
                    <option>Salaries</option>
                    <option>Maintenance</option>
                    <option>Marketing</option>
                    <option>General</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-5 bg-rose-500 text-white rounded-2xl font-black text-xl shadow-lg shadow-rose-100 hover:bg-rose-600 transition-all flex items-center justify-center space-x-3 active:scale-[0.98]"
              >
                <CheckCircle2 size={24} />
                <span>Save Expense</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
