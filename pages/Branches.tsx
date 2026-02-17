
import React, { useState } from 'react';
import { Building2, Plus, MapPin, Phone, CheckCircle2, MoreVertical, Building } from 'lucide-react';
import { useApp } from '../App';
import { Branch } from '../types';

const Branches: React.FC = () => {
  const { state, setState } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', location: '', phone: '' });

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    const newBranch: Branch = {
      id: `b-${state.branches.length + 1}`,
      ...formData,
      isMainBranch: state.branches.length === 0,
      createdAt: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      branches: [...prev.branches, newBranch]
    }));
    setIsModalOpen(false);
    setFormData({ name: '', location: '', phone: '' });
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Branch Management</h1>
          <p className="text-slate-500 font-medium">Configure and monitor your retail store network.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center space-x-3"
        >
          <Plus size={24} />
          <span>New Branch</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {state.branches.map(branch => (
          <div key={branch.id} className="bg-white rounded-[40px] border border-slate-100 shadow-sm p-10 relative overflow-hidden group hover:border-indigo-300 transition-all">
            <div className="flex justify-between items-start mb-10">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center">
                <Building size={32} />
              </div>
              {branch.isMainBranch && (
                <span className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">HQ Center</span>
              )}
            </div>
            
            <h3 className="text-2xl font-black text-slate-900 mb-6">{branch.name}</h3>
            
            <div className="space-y-4 mb-10">
              <div className="flex items-center space-x-4 text-slate-500 font-medium">
                <MapPin size={18} className="text-slate-300" />
                <span className="text-sm">{branch.location}</span>
              </div>
              <div className="flex items-center space-x-4 text-slate-500 font-medium">
                <Phone size={18} className="text-slate-300" />
                <span className="text-sm">{branch.phone}</span>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Revenue Today</span>
                <span className="text-xl font-black text-slate-900">$2,450</span>
              </div>
              <button className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                <MoreVertical size={20} />
              </button>
            </div>
          </div>
        ))}

        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-slate-50 border-4 border-dashed border-slate-200 rounded-[40px] p-10 flex flex-col items-center justify-center space-y-4 hover:bg-indigo-50/50 hover:border-indigo-300 transition-all group"
        >
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-300 group-hover:text-indigo-600 shadow-sm">
            <Plus size={32} />
          </div>
          <span className="text-xl font-black text-slate-400 group-hover:text-indigo-600">Register Branch</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
              <h2 className="text-2xl font-black">Branch Setup</h2>
              <Plus className="cursor-pointer rotate-45" onClick={() => setIsModalOpen(false)} />
            </div>
            <form onSubmit={handleAddBranch} className="p-10 space-y-6">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Branch Name</label>
                <input required type="text" placeholder="e.g. Uptown Retail" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Street Address</label>
                <input required type="text" placeholder="123 Shopping Blvd" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Contact Number</label>
                <input required type="tel" placeholder="555-0100" className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-xl shadow-xl hover:bg-indigo-700 transition-all">Initialize Storefront</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Branches;
