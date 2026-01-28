import React, { useState, useMemo } from 'react';
import { Product, OnlineOrder, OrderStatus } from '../../shared/types';
import { vfdService } from '../../backend/services/vfdService';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, Monitor, Check, CheckCircle, Loader2, ShoppingBag, X, ScanBarcode, Wallet, QrCode } from 'lucide-react';
import ReceiptSuccess from './ReceiptSuccess';

// ==================== CUSTOM HOOKS ====================
import { useCart } from '../hooks/useCart';
import { usePayment } from '../hooks/usePayment';
import { useVFDConnection } from '../hooks/useVFDConnection';

// ==================== UTILITY FUNCTIONS ====================
import { 
  calculateSubtotal, 
  calculateTax, 
  calculateTotal, 
  calculateTotalItems,
  filterProducts,
  extractCategories
} from '../utils/posHelpers';

interface PosTerminalProps {
  products: Product[];
  onProcessTransaction: (items: any[], total: number, method: any) => void;
  onlineOrders?: OnlineOrder[];
  onUpdateOrderStatus?: (orderId: string, status: OrderStatus) => void;
}

const PosTerminal: React.FC<PosTerminalProps> = ({ products, onProcessTransaction }) => {
  // ==================== SEARCH & FILTER STATE ====================
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  
  // ==================== CUSTOM HOOKS ====================
  const { cart, justAddedId, addToCart, removeFromCart, updateQuantity, clearCart } = useCart();
  const { vfdConnected, toggleDisplayConnection } = useVFDConnection();
  const { 
    processingPayment, 
    selectedPaymentMethod, 
    paymentSuccess, 
    showPaymentModal,
    openPaymentModal,
    closePaymentModal
  } = usePayment();
  
  // ==================== RECEIPT STATE ====================
  const [showReceiptSuccess, setShowReceiptSuccess] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<{
    id: string;
    date: string;
    total: number;
    amountPaid: number;
    changeDue: number;
    method: string;
  } | null>(null);

  // ==================== COMPUTED VALUES ====================
  const categories = useMemo(() => extractCategories(products), [products]);
  const filteredProducts = useMemo(() => 
    filterProducts(products, searchTerm, categoryFilter), 
    [products, searchTerm, categoryFilter]
  );
  
  const subtotal = calculateSubtotal(cart);
  const tax = calculateTax(subtotal);
  const total = calculateTotal(subtotal, tax);
  const totalItemsCount = calculateTotalItems(cart);

  // ==================== EVENT HANDLERS ====================
  
  const handlePayment = async (method: any, amountPaid?: number) => {
    const { handlePayment: processPayment } = usePayment();
    
    await processPayment(
      method,
      total,
      cart,
      onProcessTransaction,
      (transactionData) => {
        setLastTransaction(transactionData);
        clearCart();
        setIsMobileCartOpen(false);
        setShowReceiptSuccess(true);
      },
      amountPaid
    );
  };

  const handleEmailReceipt = () => {
    alert('Email receipt functionality - Coming soon!');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleStartNewSale = () => {
    setShowReceiptSuccess(false);
    setLastTransaction(null);
  };

  // ==================== RENDER ====================
  
  // Show Receipt Success Screen
  if (showReceiptSuccess && lastTransaction) {
    return (
      <ReceiptSuccess
        transactionId={lastTransaction.id}
        date={lastTransaction.date}
        totalAmount={lastTransaction.total}
        amountPaid={lastTransaction.amountPaid}
        changeDue={lastTransaction.changeDue}
        paymentMethod={lastTransaction.method}
        onEmailReceipt={handleEmailReceipt}
        onPrint={handlePrint}
        onStartNewSale={handleStartNewSale}
      />
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-full max-h-screen overflow-hidden bg-white relative">
      {/* Product Grid Area */}
      <div className="flex-1 flex flex-col h-full max-h-screen overflow-hidden">
        {/* Quick Stats Bar */}
        <div className="bg-brand-600 text-white px-3 py-1.5 md:px-4 md:py-2 flex items-center justify-between shadow-md flex-shrink-0">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="font-medium">POS Ready</span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShoppingBag className="w-4 h-4"/>
              <span>{filteredProducts.length} Products Available</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline">Today:</span>
            <span className="font-bold">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-2 md:p-4 bg-white border-b flex flex-col gap-2 md:gap-4 items-center shadow-sm flex-shrink-0">
          <div className="flex gap-4 w-full">
            <div className="relative flex-1 w-full group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-500 w-6 h-6 transition-colors" />
                <input
                autoFocus
                type="text"
                placeholder="Search name or scan barcode..."
                className="w-full pl-10 md:pl-12 pr-4 py-2 md:py-3 text-sm md:text-lg border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 focus:outline-none transition-all shadow-sm hover:shadow-md"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                    <button 
                        onClick={() => setSearchTerm('')} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors animate-scale-in p-1 hover:bg-red-50 rounded-full"
                    >
                        <X className="w-5 h-5"/>
                    </button>
                )}
            </div>
            
            <button 
                onClick={toggleDisplayConnection}
                title={vfdConnected ? "Disconnect Customer Display" : "Connect Customer Display (USB)"}
                className={`p-3 rounded-lg transition-colors border flex items-center justify-center gap-2 flex-shrink-0 ${vfdConnected ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'bg-white border-gray-200 text-gray-400 hover:bg-white'}`}
            >
                <Monitor className={`w-6 h-6 ${vfdConnected ? 'animate-pulse' : ''}`} />
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar w-full">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 md:px-5 py-1.5 md:py-2.5 rounded-full whitespace-nowrap text-xs md:text-base font-medium transition-all duration-300 ${
                  categoryFilter === cat 
                    ? 'bg-gradient-to-r from-brand-600 to-red-600 text-white shadow-lg transform scale-105' 
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-brand-300 hover:text-brand-600 hover:shadow-md active:scale-95'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-2 md:p-4 scroll-smooth bg-white">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 py-20">
              <Search className="w-20 h-20 mb-4 opacity-20"/>
              <p className="text-xl font-bold text-gray-500">No products found</p>
              <p className="text-sm text-gray-400 mt-2">Try adjusting your search or filter</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-4 pb-24 md:pb-4">
              {filteredProducts.map((product, index) => (
                <div 
                  key={product.id} 
                  onClick={() => addToCart(product)}
                  className={`bg-white p-2 md:p-4 rounded-xl md:rounded-2xl shadow-sm border-2 cursor-pointer transition-all duration-300 relative group overflow-hidden animate-scale-in
                      ${justAddedId === product.id ? 'ring-4 ring-brand-400 shadow-brand-200 shadow-2xl scale-[0.98] border-brand-300' : 'border-gray-100 hover:shadow-2xl hover:scale-[1.05] hover:-translate-y-2 hover:border-brand-200 active:scale-[0.98]'}
                  `}
                  style={{animationDelay: `${index * 0.03}s`}}
                >
                   {/* Success Flash Overlay */}
                   {justAddedId === product.id && (
                       <div className="absolute inset-0 bg-brand-500/20 z-10 flex items-center justify-center animate-fade-in">
                           <div className="bg-white rounded-full p-3 shadow-2xl animate-pop">
                              <Check className="w-10 h-10 text-brand-600" />
                           </div>
                       </div>
                   )}

                  {/* Stock Badge */}
                  {product.stock < 20 && (
                    <div className="absolute top-2 left-2 z-10">
                      <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                        Low Stock
                      </span>
                    </div>
                  )}

                  {/* Quick Add Button */}
                  <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-brand-600 text-white p-2 rounded-full shadow-lg">
                      <Plus className="w-4 h-4"/>
                    </div>
                  </div>

                  <div className="w-full aspect-square mb-3 bg-gray-100 rounded-xl overflow-hidden relative shadow-inner">
                     <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                     <div className="absolute bottom-2 right-2 bg-brand-600 text-white px-3 py-1.5 rounded-lg text-sm md:text-base font-bold shadow-lg transform group-hover:scale-110 transition-transform">
                       ₱{product.price.toFixed(2)}
                     </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-gray-900 text-sm md:text-base leading-tight line-clamp-2 group-hover:text-brand-600 transition-colors">{product.name}</h3>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                          <ScanBarcode className="w-3 h-3 text-gray-400"/>
                          SKU: {product.sku}
                      </p>
                      <p className={`text-xs font-bold ${product.stock < 20 ? 'text-red-600' : 'text-green-600'}`}>
                          {product.stock} units
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Cart Summary (Mobile) */}
      {!isMobileCartOpen && cart.length > 0 && (
          <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 animate-slide-up">
              <button 
                onClick={() => setIsMobileCartOpen(true)}
                className="w-full bg-brand-800 text-white p-4 rounded-2xl shadow-2xl flex justify-between items-center hover:shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              >
                  <div className="flex items-center gap-3">
                      <div className="bg-white text-brand-900 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-inner animate-pulse">
                          {totalItemsCount}
                      </div>
                      <span className="font-bold text-lg">View Order</span>
                  </div>
                  <span className="font-bold text-xl">₱{total.toFixed(2)}</span>
              </button>
          </div>
      )}

      {/* Cart / Checkout Sidebar */}
      <div className={`fixed inset-0 z-50 md:static md:z-auto bg-white border-l shadow-xl md:shadow-none flex flex-col transition-transform duration-300 transform max-h-screen overflow-hidden
        ${isMobileCartOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'} 
        md:w-[24rem] lg:w-[26rem]
      `}> 
        
        {/* Mobile close button */}
        <div className="md:hidden p-4 border-b flex justify-between items-center bg-white">
           <h2 className="font-bold text-xl flex items-center gap-2">
               <ShoppingBag className="w-5 h-5"/> Current Order
           </h2>
           <button onClick={() => setIsMobileCartOpen(false)} className="p-2 bg-white rounded-full hover:bg-white border">
               <X className="w-5 h-5 text-gray-700"/>
           </button>
        </div>

        <div className="p-4 border-b hidden md:flex justify-between items-center bg-brand-600 text-white">
            <div>
              <h2 className="font-bold text-xl flex items-center gap-2"><ShoppingBag className="w-6 h-6"/> Current Order</h2>
              <p className="text-xs text-brand-100 mt-0.5">{cart.length} item{cart.length !== 1 ? 's' : ''} • {totalItemsCount} unit{totalItemsCount !== 1 ? 's' : ''}</p>
            </div>
            {cart.length > 0 && (
                <button onClick={() => {
                    clearCart();
                }} className="bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all">"
                    <Trash2 className="w-4 h-4"/> Clear All
                </button>
            )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
            {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12">
                    <div className="w-24 h-24 bg-gray-200 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                        <ShoppingBag className="w-12 h-12 opacity-40"/>
                    </div>
                    <p className="text-xl font-bold text-gray-500">Cart is empty</p>
                    <p className="text-sm text-gray-400 mt-1">Tap on products to add them</p>
                    <button 
                        onClick={() => setIsMobileCartOpen(false)}
                        className="md:hidden mt-6 bg-brand-600 text-white font-bold px-8 py-3 rounded-xl shadow-lg hover:bg-brand-700 transition-all"
                    >
                        Start Shopping
                    </button>
                </div>
            ) : (
                cart.map((item, idx) => (
                    <div key={item.id} className="bg-white rounded-xl p-4 border-2 border-gray-100 hover:border-brand-200 hover:shadow-md transition-all animate-slide-up group" style={{animationDelay: `${idx * 0.05}s`}}>
                        <div className="flex items-start gap-3">
                          {/* Product Image Thumbnail */}
                          <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover"/>
                          </div>
                          
                          {/* Product Info */}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-base text-gray-900 line-clamp-2 leading-tight">{item.name}</h4>
                            <p className="text-sm text-gray-500 mt-0.5">₱{item.price.toFixed(2)} per unit</p>
                            
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-2 mt-3">
                              <button 
                                onClick={() => updateQuantity(item.id, -1)} 
                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-red-100 rounded-lg border border-gray-200 hover:border-red-300 transition-all group/btn"
                              >
                                <Minus className="w-4 h-4 text-gray-600 group-hover/btn:text-red-600"/>
                              </button>
                              <div className="bg-brand-50 border-2 border-brand-200 px-4 py-1 rounded-lg">
                                <span className="text-base font-bold text-brand-700">{item.quantity}</span>
                              </div>
                              <button 
                                onClick={() => updateQuantity(item.id, 1)} 
                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-green-100 rounded-lg border border-gray-200 hover:border-green-300 transition-all group/btn"
                              >
                                <Plus className="w-4 h-4 text-gray-600 group-hover/btn:text-green-600"/>
                              </button>
                              <button 
                                onClick={() => removeFromCart(item.id)}
                                className="ml-auto w-8 h-8 flex items-center justify-center bg-red-50 hover:bg-red-100 rounded-lg border border-red-200 transition-all opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4 text-red-600"/>
                              </button>
                            </div>
                          </div>
                          
                          {/* Item Total */}
                          <div className="text-right flex-shrink-0">
                            <p className="text-lg font-bold text-brand-600">₱{(item.price * item.quantity).toFixed(2)}</p>
                            <p className="text-xs text-gray-400 mt-1">{item.quantity} × ₱{item.price.toFixed(2)}</p>
                          </div>
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* Totals Section */}
        <div className="p-5 bg-white border-t-2 shadow-[0_-8px_16px_-4px_rgba(0,0,0,0.1)]">
            <div className="bg-gray-50 rounded-xl p-4 mb-4 border">
              <div className="flex justify-between text-gray-600 text-base font-medium mb-2">
                  <span>Subtotal</span>
                  <span className="font-semibold">₱{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 text-base font-medium pb-3 border-b border-dashed">
                  <span>Tax (10%)</span>
                  <span className="font-semibold">₱{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-3">
                  <span className="text-lg font-bold text-gray-700">Total Amount</span>
                  <div className="text-right">
                    <span className="text-3xl font-black text-brand-600">₱{total.toFixed(2)}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{totalItemsCount} item{totalItemsCount !== 1 ? 's' : ''}</p>
                  </div>
              </div>
            </div>
            
            <button 
                disabled={cart.length === 0}
                onClick={() => {
                    openPaymentModal();
                    vfdService.showTotal(total);
                }}
                className="w-full bg-brand-600 text-white py-4 rounded-xl font-bold text-xl shadow-lg hover:shadow-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
                <CreditCard className="w-6 h-6"/>
                Proceed to Payment
            </button>
            <button 
                onClick={() => setIsMobileCartOpen(false)}
                className="md:hidden w-full py-3 text-gray-500 font-medium hover:text-gray-800"
            >
                Continue Shopping
            </button>
        </div>
      </div>

      {/* Payment Modal (Bottom Sheet style on Mobile) */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 animate-fade-in">
            <div className="bg-white w-full h-auto max-h-[90vh] md:max-w-lg rounded-t-2xl md:rounded-2xl shadow-2xl overflow-y-auto animate-slide-up">
                <div className="p-5 border-b bg-white flex justify-between items-center sticky top-0 z-10">
                    <h3 className="font-bold text-xl">Select Payment Method</h3>
                    <button 
                        onClick={() => !processingPayment && closePaymentModal()} 
                        className={`p-2 hover:bg-gray-100 rounded-full ${processingPayment ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={processingPayment}
                    >
                        <X className="w-6 h-6 text-gray-500"/>
                    </button>
                </div>
                <div className="p-6 md:p-8">
                    <div className="text-center mb-8">
                        <p className="text-gray-500 text-base font-medium mb-1">Total Amount</p>
                        <p className="text-5xl font-black text-brand-900">₱{total.toFixed(2)}</p>
                    </div>
                    
                    {paymentSuccess ? (
                        <div className="flex flex-col items-center justify-center py-8 animate-fade-in">
                             <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-pop">
                                 <CheckCircle className="w-12 h-12 text-green-600" />
                             </div>
                             <h4 className="text-2xl font-bold text-gray-900">Payment Approved</h4>
                             <p className="text-gray-500 text-base mt-2">Receipt sent to email</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* E-Wallets Section */}
                            <div>
                                <h4 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                                    <Wallet className="w-4 h-4"/>
                                    E-Wallets & Digital Payments
                                </h4>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {[
                                        { id: 'GCash', icon: Smartphone, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-500', description: 'Scan QR Code' },
                                        { id: 'PayMaya', icon: Wallet, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-500', description: 'Scan QR Code' },
                                        { id: 'InstaPay', icon: QrCode, color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-500', description: 'Bank Transfer' }
                                    ].map((method) => {
                                        const isSelected = selectedPaymentMethod === method.id;
                                        const isFaded = processingPayment && !isSelected;
                                        
                                        return (
                                            <button 
                                                key={method.id}
                                                disabled={processingPayment}
                                                onClick={() => handlePayment(method.id as any)} 
                                                className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-xl transition-all duration-300 gap-2
                                                    ${isSelected 
                                                        ? `${method.bgColor} ${method.borderColor} ring-2 ring-offset-1 shadow-lg scale-[1.02]` 
                                                        : isFaded 
                                                            ? 'opacity-30 grayscale cursor-not-allowed border-gray-100' 
                                                            : `hover:${method.bgColor} hover:${method.borderColor} hover:shadow-md border-gray-200 hover:scale-[1.02]`
                                                    }
                                                `}
                                            >
                                                {isSelected && processingPayment ? (
                                                    <>
                                                        <Loader2 className={`w-10 h-10 ${method.color} animate-spin`} />
                                                        <span className="text-xs text-gray-500 animate-pulse">Verifying...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <method.icon className={`w-10 h-10 ${method.color}`} />
                                                        <div className="text-center">
                                                            <span className={`text-base font-bold block ${isSelected ? method.color : 'text-gray-700'}`}>
                                                                {method.id}
                                                            </span>
                                                            <span className="text-xs text-gray-500">{method.description}</span>
                                                        </div>
                                                    </>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Traditional Payments Section */}
                            <div>
                                <h4 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                                    <CreditCard className="w-4 h-4"/>
                                    Traditional Payments
                                </h4>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {[
                                        { id: 'Cash', icon: Banknote, color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-500', description: 'Cash Payment' },
                                        { id: 'Card', icon: CreditCard, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-500', description: 'Debit/Credit' },
                                        { id: 'Mobile', icon: Smartphone, color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-500', description: 'Other Mobile' }
                                    ].map((method) => {
                                        const isSelected = selectedPaymentMethod === method.id;
                                        const isFaded = processingPayment && !isSelected;
                                        
                                        return (
                                            <button 
                                                key={method.id}
                                                disabled={processingPayment}
                                                onClick={() => handlePayment(method.id as any)} 
                                                className={`relative flex flex-col items-center justify-center p-4 border-2 rounded-xl transition-all duration-300 gap-2
                                                    ${isSelected 
                                                        ? `${method.bgColor} ${method.borderColor} ring-2 ring-offset-1 shadow-lg scale-[1.02]` 
                                                        : isFaded 
                                                            ? 'opacity-30 grayscale cursor-not-allowed border-gray-100' 
                                                            : `hover:${method.bgColor} hover:${method.borderColor} hover:shadow-md border-gray-200 hover:scale-[1.02]`
                                                    }
                                                `}
                                            >
                                                {isSelected && processingPayment ? (
                                                    <>
                                                        <Loader2 className={`w-10 h-10 ${method.color} animate-spin`} />
                                                        <span className="text-xs text-gray-500 animate-pulse">Processing...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <method.icon className={`w-10 h-10 ${method.color}`} />
                                                        <div className="text-center">
                                                            <span className={`text-base font-bold block ${isSelected ? method.color : 'text-gray-700'}`}>
                                                                {method.id}
                                                            </span>
                                                            <span className="text-xs text-gray-500">{method.description}</span>
                                                        </div>
                                                    </>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {processingPayment && !paymentSuccess && (
                        <div className="mt-8 text-center text-base text-gray-500 animate-pulse font-medium">
                            Processing transaction...
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default PosTerminal;