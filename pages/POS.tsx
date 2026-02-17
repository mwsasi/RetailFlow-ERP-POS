
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Printer, X, 
  Scan, Star, Camera, CheckCircle2, RefreshCw, Smartphone, AlertCircle
} from 'lucide-react';
import { useApp } from '../App';
import { Product, PaymentType, Sale, CartItem } from '../types';

// Sound Feedback Utility
const playBeep = () => {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.1);
};

// Camera Scanner Component
const CameraScanner: React.FC<{ onScan: (code: string) => void; onClose: () => void }> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const scanningRef = useRef<boolean>(true);

  useEffect(() => {
    // Check for BarcodeDetector API (Chromium-based browsers)
    if (!('BarcodeDetector' in window)) {
      setIsSupported(false);
      return;
    }

    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        detectBarcodes();
      } catch (err) {
        setError('Camera access denied or unavailable. Please check permissions.');
      }
    };

    const detectBarcodes = async () => {
      // @ts-ignore - BarcodeDetector is experimental but works in many modern browsers
      const barcodeDetector = new window.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'code_93', 'itf', 'qr_code']
      });

      const scanFrame = async () => {
        if (!scanningRef.current || !videoRef.current) return;

        try {
          // @ts-ignore
          const barcodes = await barcodeDetector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const code = barcodes[0].rawValue;
            scanningRef.current = false; // Pause scanning
            playBeep();
            onScan(code);
            return; // onScan will typically close the component
          }
        } catch (e) {
          // Frame might not be ready
        }

        if (scanningRef.current) {
          requestAnimationFrame(scanFrame);
        }
      };

      requestAnimationFrame(scanFrame);
    };

    startCamera();

    return () => {
      scanningRef.current = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onScan]);

  if (!isSupported) {
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/90 p-6 backdrop-blur-md">
        <div className="bg-white p-8 rounded-[40px] text-center max-w-sm space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto">
            <AlertCircle size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-900">Native Scanner Missing</h3>
          <p className="text-slate-500 text-sm font-medium leading-relaxed">Your browser does not support the native Barcode Detection API. Please use Google Chrome or Microsoft Edge on a supported device.</p>
          <button onClick={onClose} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black active:scale-95 transition-transform">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[150] flex flex-col bg-slate-950">
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        
        {/* Scanner Viewfinder Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-80 h-48 border-2 border-indigo-500/50 rounded-3xl relative">
            <div className="absolute inset-0 border-[60px] border-slate-950/60 rounded-3xl" />
            
            {/* Corner Markers */}
            <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-indigo-500 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-indigo-500 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-indigo-500 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-indigo-500 rounded-br-xl" />
            
            {/* Animated Scanning Line */}
            <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-indigo-500 shadow-[0_0_15px_rgba(79,70,229,1)] animate-pulse" />
          </div>
          <div className="mt-12 px-8 py-3 bg-slate-900/80 backdrop-blur-md rounded-full border border-white/10">
            <p className="text-white font-black uppercase tracking-widest text-[10px]">Align barcode to terminal scan</p>
          </div>
        </div>

        <button 
          onClick={onClose} 
          className="absolute top-10 right-10 w-14 h-14 bg-white/10 hover:bg-white/20 text-white rounded-2xl flex items-center justify-center backdrop-blur-xl border border-white/10 transition-all active:scale-90"
        >
          <X size={28} />
        </button>
      </div>
      
      {error && (
        <div className="absolute bottom-10 left-10 right-10 p-6 bg-rose-500 text-white rounded-[32px] text-center font-black shadow-2xl flex items-center justify-center gap-3">
          <AlertCircle size={24} /> {error}
        </div>
      )}
    </div>
  );
};

const POS: React.FC = () => {
  const { state, setState, activeBranch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.CASH);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [paymentRef, setPaymentRef] = useState('');

  if (!activeBranch) return (
    <div className="h-full flex flex-col items-center justify-center p-20 text-center">
       <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-[32px] flex items-center justify-center mb-8">
          <X size={48} />
       </div>
       <h2 className="text-3xl font-black text-slate-900 mb-4">Branch Context Required</h2>
       <p className="text-slate-500 max-w-sm font-medium">Please select a physical branch from the side menu to initialize the POS terminal.</p>
    </div>
  );

  const getBranchStock = (productId: string) => 
    state.branchInventory.find(inv => inv.productId === productId && inv.branchId === activeBranch.id)?.quantity || 0;

  const filteredProducts = useMemo(() => 
    state.products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.barcode.includes(searchTerm)
    ), [state.products, searchTerm]);

  const addToCart = (product: Product) => {
    const stock = getBranchStock(product.id);
    if (stock <= 0) return alert("Terminal Alert: Negative inventory prevention active.");

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= stock) {
          alert("Maximum branch stock reached for this item.");
          return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1, branchStock: stock }];
    });
  };

  const handleAutoScan = (code: string) => {
    const product = state.products.find(p => p.barcode === code || p.sku === code);
    if (product) {
      addToCart(product);
      setIsCameraOpen(false); // Close after successful find
      setSearchTerm('');
    } else {
      alert(`Terminal Error: Product with code "${code}" not found in cloud registry.`);
    }
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);
    const vat = (subtotal * state.settings.vatPercentage) / 100;
    return { subtotal, vat, total: subtotal + vat };
  }, [cart, state.settings.vatPercentage]);

  const handleCheckout = async () => {
    setIsProcessing(true);
    // Simulate Card Terminal API delay
    await new Promise(r => setTimeout(r, 2000));
    
    const invoiceNumber = `RF-${Math.floor(100000 + Math.random() * 900000)}`;
    const ref = `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const newSale: Sale = {
      id: Math.random().toString(36).substr(2, 9),
      companyId: state.company?.id || '',
      branchId: activeBranch.id,
      invoiceNumber,
      paymentType,
      subtotal: totals.subtotal,
      vatAmount: totals.vat,
      totalAmount: totals.total,
      amountPaid: totals.total,
      paymentRef: paymentType === PaymentType.CARD_API ? ref : undefined,
      items: cart.map(i => ({ productId: i.id, productName: i.name, quantity: i.quantity, price: i.sellingPrice })),
      createdAt: new Date().toISOString()
    };

    setState(prev => ({
      ...prev,
      branchInventory: prev.branchInventory.map(inv => {
        const cartItem = cart.find(ci => ci.id === inv.productId && inv.branchId === activeBranch.id);
        return cartItem ? { ...inv, quantity: inv.quantity - cartItem.quantity } : inv;
      }),
      sales: [...prev.sales, newSale]
    }));

    setPaymentRef(ref);
    setIsProcessing(false);
    setIsSuccess(true);
  };

  const reset = () => {
    setCart([]);
    setIsSuccess(false);
    setPaymentRef('');
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-8 overflow-hidden">
      
      {/* Product Module */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
            <input
              type="text"
              placeholder="Scan or Search Product Cloud..."
              className="w-full pl-16 pr-6 py-5 bg-white border border-slate-200 rounded-[32px] shadow-sm focus:ring-4 focus:ring-indigo-100 outline-none font-black text-xl placeholder-slate-300"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsCameraOpen(true)}
            className="bg-slate-900 text-white p-5 rounded-[28px] shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
            title="Launch Terminal Scanner"
          >
            <Camera size={24} className="group-hover:rotate-12 transition-transform" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-10 scrollbar-hide">
          {filteredProducts.map(p => {
            const stock = getBranchStock(p.id);
            return (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={stock <= 0}
                className={`group bg-white p-6 rounded-[32px] border border-slate-100 text-left hover:border-indigo-500 hover:shadow-2xl transition-all flex flex-col relative overflow-hidden ${stock <= 0 ? 'opacity-40 grayscale' : ''}`}
              >
                <div className="flex justify-between items-start mb-6">
                  <span className="text-[10px] font-black uppercase bg-slate-100 px-3 py-1.5 rounded-full text-slate-500 tracking-widest">{p.sku}</span>
                  <div className={`w-3 h-3 rounded-full ${stock < 10 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                </div>
                <h3 className="font-black text-slate-900 leading-tight mb-2 h-12 line-clamp-2">{p.name}</h3>
                <div className="mt-auto pt-4 flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Branch Stock: {stock}</p>
                    <p className="text-2xl font-black text-indigo-600">${p.sellingPrice.toFixed(2)}</p>
                  </div>
                  <div className="bg-indigo-600 text-white p-2.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                    <Plus size={20} strokeWidth={3} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cart Module */}
      <div className="w-full lg:w-[480px] bg-slate-900 rounded-[48px] shadow-2xl flex flex-col overflow-hidden text-white border-8 border-slate-800">
        <div className="p-8 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20"><ShoppingCart size={24}/></div>
            <div>
              <h2 className="text-xl font-black tracking-tight">Active Basket</h2>
              <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Node ID: {activeBranch.id}</p>
            </div>
          </div>
          <button onClick={() => setCart([])} className="text-white/20 hover:text-rose-500 transition-colors"><Trash2 size={24}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="flex items-center space-x-4 bg-white/5 p-4 rounded-[32px] border border-white/5">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-white truncate">{item.name}</p>
                <p className="text-xs text-indigo-400 font-bold">${item.sellingPrice.toFixed(2)}</p>
              </div>
              <div className="flex items-center bg-black/40 border border-white/10 rounded-2xl p-1">
                <button onClick={() => setCart(c => c.map(i => i.id === item.id ? {...i, quantity: Math.max(1, i.quantity - 1)} : i))} className="p-1.5 hover:text-indigo-400"><Minus size={16}/></button>
                <span className="w-8 text-center text-sm font-black">{item.quantity}</span>
                <button onClick={() => setCart(c => c.map(i => i.id === item.id ? {...i, quantity: Math.min(item.branchStock, i.quantity + 1)} : i))} className="p-1.5 hover:text-indigo-400"><Plus size={16}/></button>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-10">
              <Scan size={120} strokeWidth={1} />
              <p className="mt-6 font-black text-2xl uppercase tracking-[0.2em]">Idle Terminal</p>
            </div>
          )}
        </div>

        <div className="p-10 bg-slate-800/50 space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setPaymentType(PaymentType.CASH)}
              className={`p-5 rounded-3xl border-2 font-black transition-all flex flex-col items-center gap-2 ${paymentType === PaymentType.CASH ? 'bg-white border-white text-slate-900' : 'bg-white/5 border-white/5 text-slate-500'}`}
            >
              <Banknote size={24} /> CASH
            </button>
            <button 
              onClick={() => setPaymentType(PaymentType.CARD_API)}
              className={`p-5 rounded-3xl border-2 font-black transition-all flex flex-col items-center gap-2 ${paymentType === PaymentType.CARD_API ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-500/20' : 'bg-white/5 border-white/5 text-slate-500'}`}
            >
              <Smartphone size={24} /> CARD API
            </button>
          </div>

          <div className="pt-6 border-t border-white/5 space-y-2">
            <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 tracking-widest">
              <span>Payable Total</span>
              <span>VAT Incl.</span>
            </div>
            <h3 className="text-5xl font-black text-white tracking-tighter leading-none">${totals.total.toFixed(2)}</h3>
            <button 
              disabled={cart.length === 0 || isProcessing}
              onClick={handleCheckout}
              className="w-full mt-6 py-6 bg-indigo-600 text-white rounded-[32px] font-black text-2xl shadow-2xl hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 transition-all active:scale-95 flex items-center justify-center"
            >
              {isProcessing ? <RefreshCw className="animate-spin mr-3" /> : null}
              {isProcessing ? 'Validating Payment...' : 'Authorize Transaction'}
            </button>
          </div>
        </div>
      </div>

      {/* Camera Overlay */}
      {isCameraOpen && (
        <CameraScanner onScan={handleAutoScan} onClose={() => setIsCameraOpen(false)} />
      )}

      {/* Success Modal */}
      {isSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-xl">
           <div className="bg-white w-full max-w-lg rounded-[64px] p-16 text-center shadow-2xl animate-in zoom-in duration-300">
              <div className="w-32 h-32 bg-emerald-100 text-emerald-600 rounded-[48px] flex items-center justify-center mx-auto mb-10 shadow-inner">
                <CheckCircle2 size={64} strokeWidth={3}/>
              </div>
              <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter">Synchronized!</h2>
              <p className="text-slate-500 font-bold mb-4 text-lg">Cloud Record Created Successfully.</p>
              {paymentRef && <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-12">Payment ID: {paymentRef}</p>}
              <div className="space-y-4">
                 <button className="w-full py-6 bg-indigo-600 text-white rounded-[32px] font-black flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all text-xl"><Printer size={24}/> Cloud Receipt</button>
                 <button onClick={reset} className="w-full py-6 bg-slate-100 text-slate-500 rounded-[32px] font-black hover:bg-slate-200 transition-all text-xl">New Transaction</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default POS;
