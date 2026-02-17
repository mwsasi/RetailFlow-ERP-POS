
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingCart, 
  CreditCard, 
  Banknote, 
  Printer, 
  X,
  UserPlus,
  // Added Users to imports to fix the error on line 429
  Users,
  Tag,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../App';
import { Product, CartItem, PaymentType, Customer } from '../types';
import jsPDF from 'jspdf';

const POS: React.FC = () => {
  const { state, setState } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [discount, setDiscount] = useState<number>(0);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.CASH);
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter products by search term or barcode
  const filteredProducts = useMemo(() => {
    return state.products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.barcode.includes(searchTerm) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [state.products, searchTerm]);

  const addToCart = (product: Product) => {
    if (product.stockQuantity <= 0) {
      alert("Error: Product out of stock!");
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          alert("Error: Insufficient stock available!");
          return prev;
        }
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setSearchTerm('');
    searchInputRef.current?.focus();
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        if (newQty > item.stockQuantity) {
          alert("Cannot exceed available stock!");
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);
    const vatAmount = (subtotal * state.settings.vatPercentage) / 100;
    const totalAmount = subtotal + vatAmount - discount;
    return { subtotal, vatAmount, totalAmount };
  }, [cart, state.settings.vatPercentage, discount]);

  const generateInvoiceNumber = () => {
    const count = state.sales.length + 1;
    return `RET-${count.toString().padStart(4, '0')}`;
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setIsCheckoutOpen(true);
    setAmountPaid(totals.totalAmount);
  };

  const processSale = () => {
    if (paymentType === PaymentType.CASH && amountPaid < totals.totalAmount) {
      alert("Insufficient payment amount!");
      return;
    }

    const invoiceNumber = generateInvoiceNumber();
    const newSale = {
      id: Math.random().toString(36).substr(2, 9),
      invoiceNumber,
      paymentType,
      subtotal: totals.subtotal,
      vatAmount: totals.vatAmount,
      discount,
      totalAmount: totals.totalAmount,
      amountPaid,
      changeAmount: Math.max(0, amountPaid - totals.totalAmount),
      customerId: selectedCustomerId,
      items: cart.map(item => ({
        id: Math.random().toString(36).substr(2, 9),
        saleId: '', // Will be set on backend
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        price: item.sellingPrice
      })),
      createdAt: new Date().toISOString()
    };

    // Update state (Simulate database transaction)
    setState(prev => {
      // 1. Update stock levels
      const updatedProducts = prev.products.map(p => {
        const cartItem = cart.find(ci => ci.id === p.id);
        if (cartItem) {
          return { ...p, stockQuantity: p.stockQuantity - cartItem.quantity };
        }
        return p;
      });

      // 2. Update customer credit if applicable
      const updatedCustomers = prev.customers.map(c => {
        if (c.id === selectedCustomerId && paymentType === PaymentType.CREDIT) {
          return { ...c, creditBalance: c.creditBalance + totals.totalAmount };
        }
        return c;
      });

      return {
        ...prev,
        products: updatedProducts,
        customers: updatedCustomers,
        sales: [...prev.sales, newSale]
      };
    });

    setLastInvoiceNumber(invoiceNumber);
    setIsSuccess(true);
    setIsCheckoutOpen(false);
  };

  const resetPOS = () => {
    setCart([]);
    setDiscount(0);
    setSelectedCustomerId('');
    setIsSuccess(false);
    setAmountPaid(0);
    setSearchTerm('');
  };

  const printReceipt = () => {
    const sale = state.sales.find(s => s.invoiceNumber === lastInvoiceNumber);
    if (!sale) return;

    const doc = new jsPDF({
      unit: 'mm',
      format: [80, 200] // Receipt printer size
    });

    doc.setFontSize(14);
    doc.text(state.settings.shopName, 40, 10, { align: 'center' });
    doc.setFontSize(8);
    doc.text(`Invoice: ${sale.invoiceNumber}`, 10, 20);
    doc.text(`Date: ${new Date(sale.createdAt).toLocaleString()}`, 10, 25);
    doc.line(10, 28, 70, 28);
    
    let y = 35;
    doc.text('Item', 10, y);
    doc.text('Qty', 45, y);
    doc.text('Price', 55, y);
    doc.text('Total', 65, y);
    y += 5;

    sale.items.forEach(item => {
      doc.text(item.productName.substring(0, 20), 10, y);
      doc.text(item.quantity.toString(), 45, y);
      doc.text(item.price.toFixed(2), 55, y);
      doc.text((item.price * item.quantity).toFixed(2), 65, y);
      y += 5;
    });

    doc.line(10, y, 70, y);
    y += 5;
    doc.text(`Subtotal:`, 40, y);
    doc.text(`${state.settings.currency}${sale.subtotal.toFixed(2)}`, 65, y, { align: 'right' });
    y += 5;
    doc.text(`VAT (${state.settings.vatPercentage}%):`, 40, y);
    doc.text(`${state.settings.currency}${sale.vatAmount.toFixed(2)}`, 65, y, { align: 'right' });
    y += 5;
    doc.text(`Discount:`, 40, y);
    doc.text(`${state.settings.currency}${sale.discount.toFixed(2)}`, 65, y, { align: 'right' });
    y += 5;
    doc.setFontSize(10);
    doc.text(`Grand Total:`, 40, y);
    doc.text(`${state.settings.currency}${sale.totalAmount.toFixed(2)}`, 65, y, { align: 'right' });
    y += 7;
    doc.setFontSize(8);
    doc.text(`Payment: ${sale.paymentType}`, 10, y);
    y += 10;
    doc.text('Thank you for shopping!', 40, y, { align: 'center' });

    doc.save(`receipt-${sale.invoiceNumber}.pdf`);
  };

  return (
    <div className="h-[calc(100vh-120px)] lg:h-[calc(100vh-64px)] flex flex-col lg:flex-row gap-6 overflow-hidden">
      
      {/* Left Side: Product Search and Grid */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search product name, SKU or scan barcode..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredProducts.length === 1) {
                  addToCart(filteredProducts[0]);
                }
              }}
            />
          </div>
          <select 
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none text-slate-600 font-medium hidden md:block"
            onChange={(e) => {
              const cat = state.categories.find(c => c.name === e.target.value);
              setSearchTerm(cat ? cat.name : '');
            }}
          >
            <option value="">All Categories</option>
            {state.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {filteredProducts.map(product => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={product.stockQuantity <= 0}
              className={`flex flex-col text-left bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-300 hover:shadow-md transition-all group relative overflow-hidden ${product.stockQuantity <= 0 ? 'opacity-60 grayscale cursor-not-allowed' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{product.sku}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${product.stockQuantity <= product.minStockLevel ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  Stock: {product.stockQuantity}
                </span>
              </div>
              <h3 className="font-bold text-slate-800 line-clamp-2 mb-2 h-10">{product.name}</h3>
              <p className="mt-auto text-xl font-black text-indigo-600">{state.settings.currency}{product.sellingPrice.toFixed(2)}</p>
              
              <div className="absolute right-0 bottom-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg">
                  <Plus size={20} />
                </div>
              </div>
            </button>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <ShoppingCart size={48} className="text-slate-200 mb-4" />
              <p className="text-slate-500 font-medium">No products found for "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Cart and Billing */}
      <div className="w-full lg:w-[420px] bg-white rounded-3xl shadow-xl shadow-slate-200 border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="text-indigo-600" size={24} />
            <h2 className="text-lg font-bold text-slate-900">Current Order</h2>
          </div>
          <button 
            onClick={() => setCart([])}
            className="text-slate-400 hover:text-rose-500 p-2 hover:bg-rose-50 rounded-xl transition-all"
          >
            <Trash2 size={20} />
          </button>
        </div>

        {/* Cart List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length > 0 ? cart.map(item => (
            <div key={item.id} className="flex items-center space-x-4 bg-slate-50 p-3 rounded-2xl group border border-transparent hover:border-indigo-100 transition-all">
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.name}</p>
                <p className="text-xs text-indigo-600 font-bold">{state.settings.currency}{item.sellingPrice.toFixed(2)}</p>
              </div>
              <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1">
                <button 
                  onClick={() => updateQuantity(item.id, -1)}
                  className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center text-sm font-black text-slate-800">{item.quantity}</span>
                <button 
                  onClick={() => updateQuantity(item.id, 1)}
                  className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="text-slate-300 hover:text-rose-500 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          )) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 opacity-50">
              <ShoppingCart size={64} className="mb-4" />
              <p className="font-medium">Cart is empty</p>
            </div>
          )}
        </div>

        {/* Customer & Discount Selectors */}
        <div className="p-4 bg-slate-50/50 border-t border-slate-100 space-y-3">
          <div className="flex items-center space-x-2">
            <UserPlus size={18} className="text-slate-400" />
            <select 
              className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
            >
              <option value="">Walk-in Customer</option>
              {state.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <Tag size={18} className="text-slate-400" />
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{state.settings.currency}</span>
              <input 
                type="number"
                placeholder="Add discount"
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none"
                value={discount || ''}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Summary and Action */}
        <div className="p-6 space-y-4 border-t border-slate-100">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span className="font-semibold">{state.settings.currency}{totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>VAT ({state.settings.vatPercentage}%)</span>
              <span className="font-semibold">{state.settings.currency}{totals.vatAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>Discount</span>
              <span className="font-semibold text-rose-500">-{state.settings.currency}{discount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-2xl font-black text-slate-900 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span className="text-indigo-600">{state.settings.currency}{totals.totalAmount.toFixed(2)}</span>
            </div>
          </div>
          <button 
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center space-x-3 shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] ${cart.length === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
          >
            <Banknote size={24} />
            <span>Pay Now</span>
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
              <h2 className="text-xl font-bold">Complete Payment</h2>
              <button onClick={() => setIsCheckoutOpen(false)} className="hover:bg-white/20 p-2 rounded-xl transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="text-center p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-slate-500 text-sm font-medium mb-1">Total Payable</p>
                <h3 className="text-4xl font-black text-slate-900">{state.settings.currency}{totals.totalAmount.toFixed(2)}</h3>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-bold text-slate-700">Payment Method</label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { type: PaymentType.CASH, icon: <Banknote />, label: 'Cash' },
                    { type: PaymentType.CARD, icon: <CreditCard />, label: 'Card' },
                    { type: PaymentType.CREDIT, icon: <Users />, label: 'Credit' }
                  ].map(method => (
                    <button
                      key={method.type}
                      onClick={() => setPaymentType(method.type)}
                      className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${paymentType === method.type ? 'bg-indigo-50 border-indigo-600 text-indigo-700' : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'}`}
                    >
                      {method.icon}
                      <span className="text-sm font-bold mt-2">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {paymentType === PaymentType.CASH && (
                <div className="space-y-4">
                  <label className="block text-sm font-bold text-slate-700">Amount Received</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{state.settings.currency}</span>
                    <input
                      autoFocus
                      type="number"
                      className="w-full pl-10 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-2xl font-black focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                      value={amountPaid || ''}
                      onChange={(e) => setAmountPaid(Number(e.target.value))}
                    />
                  </div>
                  
                  {amountPaid > totals.totalAmount && (
                    <div className="p-4 bg-emerald-50 rounded-2xl flex justify-between items-center border border-emerald-100">
                      <span className="text-emerald-700 font-bold">Change to Return:</span>
                      <span className="text-2xl font-black text-emerald-600">{state.settings.currency}{(amountPaid - totals.totalAmount).toFixed(2)}</span>
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={processSale}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center space-x-3"
              >
                <CheckCircle2 size={24} />
                <span>Confirm & Print</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isSuccess && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-indigo-900/90 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-[40px] p-10 text-center animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-2">Order Success!</h2>
            <p className="text-slate-500 mb-8">Invoice <strong>{lastInvoiceNumber}</strong> has been generated and stock updated.</p>
            
            <div className="space-y-4">
              <button
                onClick={printReceipt}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center space-x-3 hover:bg-indigo-700 transition-all"
              >
                <Printer size={20} />
                <span>Download PDF Receipt</span>
              </button>
              <button
                onClick={resetPOS}
                className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                New Order
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default POS;
