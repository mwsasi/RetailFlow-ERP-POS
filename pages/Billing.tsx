
import React from 'react';
import { CreditCard, CheckCircle2, ShieldCheck, Zap, Globe, Package, Users, Building2 } from 'lucide-react';
import { useApp } from '../App';
import { SubscriptionPlan } from '../types';

const Billing: React.FC = () => {
  const { state } = useApp();

  const plans = [
    {
      id: SubscriptionPlan.BASIC,
      name: 'Basic Node',
      price: 29,
      features: ['Single Branch', '2 Users', 'Cloud Backup', 'Basic Reports'],
      color: 'bg-slate-100',
      active: state.company?.plan === SubscriptionPlan.BASIC
    },
    {
      id: SubscriptionPlan.PRO,
      name: 'Pro Cloud',
      price: 79,
      features: ['Up to 5 Branches', 'Unlimited Users', 'AI Forecasting', 'Smart Reordering'],
      color: 'bg-indigo-50 border-2 border-indigo-600',
      active: state.company?.plan === SubscriptionPlan.PRO,
      popular: true
    },
    {
      id: SubscriptionPlan.ENTERPRISE,
      name: 'Global Corp',
      price: 199,
      features: ['Unlimited Branches', 'Full API Access', 'Custom AI Models', 'Priority Sentinel Support'],
      color: 'bg-slate-900 text-white',
      active: state.company?.plan === SubscriptionPlan.ENTERPRISE
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 max-w-6xl mx-auto">
      <header className="text-center">
        <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Plan & Billing</h1>
        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-4">Manage your SaaS Cloud Sovereignty</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map(plan => (
          <div key={plan.id} className={`${plan.color} p-10 rounded-[50px] shadow-sm relative flex flex-col group transition-all hover:scale-105`}>
            {plan.popular && (
              <div className="absolute top-0 right-10 -translate-y-1/2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-xl">
                 Most Scalable
              </div>
            )}
            <h3 className="text-2xl font-black mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-8">
               <span className="text-4xl font-black">${plan.price}</span>
               <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">/mo</span>
            </div>
            <div className="space-y-5 flex-1">
               {plan.features.map(f => (
                 <div key={f} className="flex items-center gap-3">
                    <CheckCircle2 size={18} className={plan.id === SubscriptionPlan.ENTERPRISE ? 'text-indigo-400' : 'text-indigo-600'} />
                    <span className="text-sm font-bold opacity-80">{f}</span>
                 </div>
               ))}
            </div>
            <button 
              disabled={plan.active}
              className={`w-full mt-12 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest transition-all ${
                plan.active 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' 
                : (plan.id === SubscriptionPlan.ENTERPRISE ? 'bg-white text-slate-900' : 'bg-slate-900 text-white')
              }`}
            >
              {plan.active ? 'Active Plan' : 'Scale Up'}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white p-12 rounded-[64px] border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-10">
         <div className="flex items-center gap-8">
            <div className="w-20 h-20 bg-slate-50 rounded-[28px] flex items-center justify-center text-slate-400">
               <CreditCard size={32} />
            </div>
            <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Payment Method</p>
               <h4 className="text-2xl font-black text-slate-900">Visa ending in •••• 4242</h4>
               <p className="text-xs font-bold text-slate-400 mt-1">Next invoice: $79.00 on Dec 15, 2024</p>
            </div>
         </div>
         <button className="px-10 py-5 border-2 border-slate-100 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-slate-50 transition-all">Update Wallet</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Cloud Branches', value: `${state.branches.length} / 5`, icon: <Building2 size={24}/> },
           { label: 'Active Terminals', value: '12 / ∞', icon: <Package size={24}/> },
           { label: 'Cloud Storage', value: '4.2 GB / 10', icon: <Globe size={24}/> },
           { label: 'Support Tier', value: 'Pro Direct', icon: <ShieldCheck size={24}/> },
         ].map(stat => (
           <div key={stat.label} className="bg-white p-8 rounded-[40px] border border-slate-100 text-center">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">{stat.icon}</div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{stat.label}</p>
              <p className="text-xl font-black text-slate-900">{stat.value}</p>
           </div>
         ))}
      </div>
    </div>
  );
};

export default Billing;
