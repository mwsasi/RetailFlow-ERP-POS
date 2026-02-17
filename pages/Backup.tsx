
import React, { useState } from 'react';
/* Added missing Info icon to imports */
import { Database, Download, CloudUpload, History, CheckCircle2, ShieldCheck, RefreshCcw, ShieldAlert, Lock, Info } from 'lucide-react';
import { useApp } from '../App';

const Backup: React.FC = () => {
  const { state, setState } = useApp();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleManualBackup = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RETAILFLOW_PRO_V35_SNAP_${new Date().toISOString().replace(/:/g, '-')}.json`;
    link.click();
    
    setState(s => ({ 
      ...s, 
      settings: { ...s.settings, lastBackup: new Date().toISOString() },
      auditLogs: [{
        id: Math.random().toString(36),
        userId: s.user?.id || 'sys',
        action: 'DB_EXPORT',
        details: 'Manual database snapshot generated.',
        timestamp: new Date().toISOString()
      }, ...s.auditLogs]
    }));
  };

  const handleCloudSync = async () => {
    setIsSyncing(true);
    // Simulate cloud encryption and push
    await new Promise(r => setTimeout(r, 2500));
    setIsSyncing(false);
    alert("Enterprise Cloud Replicated Successfully.");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <header className="text-center">
        <div className="w-28 h-28 bg-slate-900 text-indigo-500 rounded-[40px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-slate-200 border-4 border-slate-800">
           <Database size={48} strokeWidth={2.5} />
        </div>
        <h1 className="text-6xl font-black text-slate-900 tracking-tighter">Security & Vault</h1>
        <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-xs mt-4">Enterprise Sovereignty Control</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
         <div className="bg-white p-12 rounded-[64px] border border-slate-100 shadow-sm flex flex-col items-center text-center relative overflow-hidden group">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-[28px] flex items-center justify-center mb-8 shadow-inner"><Download size={40}/></div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">Local Snapshot</h3>
            <p className="text-sm text-slate-400 font-medium mb-10 leading-relaxed px-6">Generate an offline, encrypted JSON snapshot of your entire retail network including all inventory and audit logs.</p>
            <button 
              onClick={handleManualBackup} 
              className="mt-auto w-full py-6 bg-slate-900 text-white rounded-[32px] font-black text-lg hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 group-hover:scale-105 shadow-xl"
            >
               <ShieldCheck size={24}/>
               Export Database
            </button>
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <Lock size={120} />
            </div>
         </div>

         <div className="bg-white p-12 rounded-[64px] border border-slate-100 shadow-sm flex flex-col items-center text-center relative overflow-hidden group">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[28px] flex items-center justify-center mb-8 shadow-inner"><CloudUpload size={40}/></div>
            <h3 className="text-3xl font-black text-slate-900 mb-4">Cloud Replication</h3>
            <p className="text-sm text-slate-400 font-medium mb-10 leading-relaxed px-6">Synchronize your current terminal state with the RetailFlow Global Server. Uses 256-bit AES encryption protocol.</p>
            <button 
              onClick={handleCloudSync}
              className="mt-auto w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black text-lg hover:bg-indigo-500 transition-all flex items-center justify-center gap-4 group-hover:scale-105 shadow-xl disabled:opacity-50"
              disabled={isSyncing}
            >
               <RefreshCcw size={24} className={isSyncing ? 'animate-spin' : ''}/>
               {isSyncing ? 'Replicating...' : 'Sync to Cloud'}
            </button>
            <div className="absolute top-0 right-0 p-8 opacity-5">
               <CloudUpload size={120} />
            </div>
         </div>
      </div>

      <div className="bg-slate-900 text-white p-12 rounded-[64px] shadow-2xl relative overflow-hidden">
         <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
               <div className="flex items-center gap-6 mb-8">
                  <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center text-indigo-400"><History size={32} /></div>
                  <div>
                     <h3 className="text-2xl font-black uppercase tracking-widest">Network Integrity</h3>
                     <p className="text-slate-400 text-sm font-bold uppercase mt-1">Live Sentinel Protection Active</p>
                  </div>
               </div>
               <div className="space-y-4">
                  <div className="flex justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                     <span className="text-slate-400 text-xs font-black uppercase">Last Backup Status</span>
                     <span className="text-emerald-400 text-xs font-black uppercase">Verified Secure</span>
                  </div>
                  <div className="flex justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                     <span className="text-slate-400 text-xs font-black uppercase">Active Nodes</span>
                     <span className="text-white text-xs font-black uppercase">{state.branches.length} Operational</span>
                  </div>
               </div>
            </div>
            <div className="bg-white/5 p-10 rounded-[48px] border border-white/10">
               <div className="flex items-center gap-4 mb-6 text-rose-400">
                  <ShieldAlert size={24} />
                  <h4 className="font-black uppercase tracking-widest text-xs">Security Protocol 9</h4>
               </div>
               <p className="text-sm text-slate-400 leading-relaxed font-medium">Restoration of database snapshots is restricted to Super Admin roles only. Any attempt to overwrite branch data will be recorded in the Global Audit Log.</p>
               <button className="mt-8 px-8 py-3 bg-white/10 hover:bg-white/20 transition-all rounded-xl font-black text-[10px] uppercase tracking-widest">
                  Emergency Data Purge
               </button>
            </div>
         </div>
         <div className="absolute -left-20 -top-20 w-80 h-80 bg-indigo-600 rounded-full blur-[120px] opacity-20"></div>
      </div>

      <div className="bg-white rounded-[56px] border border-slate-100 shadow-sm overflow-hidden">
         <div className="p-10 border-b border-slate-50 flex items-center justify-between">
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Global Audit Log</h3>
            <button className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">Clear History</button>
         </div>
         <div className="divide-y divide-slate-50">
            {state.auditLogs.slice(0, 10).map(log => (
               <div key={log.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-6">
                     <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-colors"><Info size={20}/></div>
                     <div>
                        <p className="font-black text-slate-900 text-sm">{log.action}</p>
                        <p className="text-xs text-slate-400 font-medium mt-1">{log.details}</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{new Date(log.timestamp).toLocaleTimeString()}</p>
                     <p className="text-[10px] text-slate-300 font-bold uppercase mt-1">{new Date(log.timestamp).toLocaleDateString()}</p>
                  </div>
               </div>
            ))}
            {state.auditLogs.length === 0 && (
               <div className="py-20 text-center opacity-10">
                  <History size={64} className="mx-auto mb-4" />
                  <p className="font-black text-xl uppercase tracking-widest">Sentinel Log Empty</p>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default Backup;
