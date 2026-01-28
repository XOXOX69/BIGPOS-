import React from 'react';
import { Globe, RefreshCw, Share2, Smartphone, ShoppingBag, ArrowRight, Clock, CheckCircle, Package } from 'lucide-react';
import { OnlineOrder, Product } from '../../shared/types';

interface OnlineStoreProps {
    onlineOrders: OnlineOrder[];
    onPlaceTestOrder: () => void;
}

const OnlineStore: React.FC<OnlineStoreProps> = ({ onlineOrders, onPlaceTestOrder }) => {
  // Filter for most recent orders to display
  const recentOrders = [...onlineOrders].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'Pending': return 'bg-yellow-100 text-yellow-800';
          case 'Preparing': return 'bg-blue-100 text-blue-800';
          case 'Ready': return 'bg-purple-100 text-purple-800';
          case 'Completed': return 'bg-green-100 text-green-800';
          default: return 'bg-gray-100 text-gray-800';
      }
  };

  return (
    <div className="h-full bg-gray-50 p-6 overflow-y-auto">
       <div className="max-w-4xl mx-auto space-y-8">
           
           {/* Store Header */}
           <div className="bg-white p-8 rounded-2xl shadow-sm border text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 to-purple-500"></div>
               <div className="w-20 h-20 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Globe className="w-10 h-10"/>
               </div>
               <h1 className="text-2xl font-bold text-gray-900 mb-2">Online Store Dashboard</h1>
               <p className="text-gray-500 mb-6 max-w-md mx-auto">
                   Manage your digital storefront. Changes here reflect instantly on your customer-facing app.
               </p>
               <div className="flex justify-center gap-4">
                   <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 transition">
                       <Share2 className="w-5 h-5"/> Share Link
                   </button>
                   <button 
                        onClick={onPlaceTestOrder}
                        className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition animate-pulse"
                   >
                       <ShoppingBag className="w-5 h-5"/> Simulate Customer Order
                   </button>
               </div>
           </div>

           {/* Live Order Tracking Simulation */}
           <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
               <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                   <h3 className="font-bold text-lg flex items-center gap-2">
                       <Smartphone className="w-5 h-5 text-gray-500"/> Live Customer View Simulation
                   </h3>
                   <span className="text-xs text-gray-500 bg-white border px-2 py-1 rounded">What your customers see</span>
               </div>
               <div className="p-0">
                   {recentOrders.length === 0 ? (
                       <div className="p-8 text-center text-gray-500">No active orders. Place a test order above!</div>
                   ) : (
                       <div className="divide-y">
                           {recentOrders.map(order => (
                               <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
                                   <div className="flex justify-between items-start mb-2">
                                       <div>
                                           <div className="font-bold text-gray-900">{order.customerName}</div>
                                           <div className="text-xs text-gray-500">{order.orderNumber} • {new Date(order.timestamp).toLocaleTimeString()}</div>
                                       </div>
                                       <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                                           {order.status}
                                       </span>
                                   </div>
                                   <div className="text-sm text-gray-600 mb-3">
                                       {order.items.map(i => i.name).join(', ')}
                                   </div>
                                   
                                   {/* Status Progress Bar for Customer */}
                                   <div className="relative pt-4 pb-2">
                                       <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
                                           <div className={`h-full bg-brand-500 transition-all duration-1000 ${
                                               order.status === 'Pending' ? 'w-1/4' : 
                                               order.status === 'Preparing' ? 'w-2/4' : 
                                               order.status === 'Ready' ? 'w-3/4' : 'w-full bg-green-500'
                                           }`}></div>
                                       </div>
                                       <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-medium uppercase tracking-wide">
                                           <span className={order.status === 'Pending' ? 'text-brand-600 font-bold' : ''}>Received</span>
                                           <span className={order.status === 'Preparing' ? 'text-brand-600 font-bold' : ''}>Preparing</span>
                                           <span className={order.status === 'Ready' ? 'text-brand-600 font-bold' : ''}>Ready</span>
                                           <span className={order.status === 'Completed' ? 'text-green-600 font-bold' : ''}>Picked Up</span>
                                       </div>
                                   </div>
                               </div>
                           ))}
                       </div>
                   )}
               </div>
           </div>

           {/* Sync Status Info */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-white p-6 rounded-xl shadow-sm border">
                   <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                       <RefreshCw className="w-5 h-5 text-green-500"/> Sync Status
                   </h3>
                   <div className="space-y-4">
                       <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                           <span className="text-gray-600">Product Inventory</span>
                           <span className="text-green-600 text-sm font-bold bg-green-50 px-2 py-1 rounded">Synced</span>
                       </div>
                       <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                           <span className="text-gray-600">Prices</span>
                           <span className="text-green-600 text-sm font-bold bg-green-50 px-2 py-1 rounded">Synced</span>
                       </div>
                   </div>
               </div>

               <div className="bg-white p-6 rounded-xl shadow-sm border">
                   <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                       <Package className="w-5 h-5 text-purple-500"/> Mobile Features
                   </h3>
                   <ul className="space-y-3 text-sm text-gray-600">
                       <li className="flex items-center gap-2">
                           <CheckCircle className="w-4 h-4 text-purple-500"/>
                           Real-time SMS updates for customers
                       </li>
                       <li className="flex items-center gap-2">
                           <CheckCircle className="w-4 h-4 text-purple-500"/>
                           Loyalty points earned on online orders
                       </li>
                   </ul>
               </div>
           </div>
       </div>
    </div>
  );
};

export default OnlineStore;