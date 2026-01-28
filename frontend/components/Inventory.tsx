import React, { useState, useMemo } from 'react';
import { Product } from '../../shared/types';
import { generateProductDescription } from '../../backend/ai';
import { 
  Edit2, Save, Sparkles, AlertTriangle, Plus, FileUp, Printer, 
  Truck, ArrowLeftRight, ClipboardList, Factory, History, BarChart3,
  Search, Filter, Download, Package, MoreHorizontal, CheckCircle,
  Image as ImageIcon, Upload, ScanBarcode, RefreshCw, X
} from 'lucide-react';

interface InventoryProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onAddProduct: (product: Product) => void;
  onNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  initialView?: InventoryView;
}

type InventoryView = 'items' | 'purchase_orders' | 'transfers' | 'adjustments' | 'production' | 'reports';

const Inventory: React.FC<InventoryProps> = ({ products, onUpdateProduct, onAddProduct, onNotification, initialView = 'items' }) => {
  const [currentView, setCurrentView] = useState<InventoryView>(initialView);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({ name: '', price: 0, stock: 0, category: 'Food', image: '', sku: '' });
  const [itemFilter, setItemFilter] = useState<'all' | 'low_stock'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  
  // Category management state - must be before useMemo
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [customCategories, setCustomCategories] = useState<string[]>(['Food', 'Drink', 'Merchandise']);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Moved hook to top level to comply with Rules of Hooks
  const categories = useMemo(() => {
    const productCategories = Array.from(new Set(products.map(p => p.category)));
    const allCategories = Array.from(new Set([...customCategories, ...productCategories]));
    return ['All', ...allCategories];
  }, [products, customCategories]);

  // Mock Data for new sections
  const [purchaseOrders, setPurchaseOrders] = useState([
      { id: 'PO-1001', supplier: 'Global Foods Inc', date: '2023-10-25', status: 'Received', total: 1250.00, items: 45 },
      { id: 'PO-1002', supplier: 'BevCo Distributors', date: '2023-10-28', status: 'Pending', total: 450.00, items: 120 },
      { id: 'PO-1003', supplier: 'Packaging Solutions', date: '2023-10-29', status: 'Draft', total: 0.00, items: 0 },
  ]);

  const [transfers, setTransfers] = useState([
      { id: 'TR-001', from: 'Main Warehouse', to: 'Store Front', date: '2023-10-26', status: 'Completed', items: 25 },
      { id: 'TR-002', from: 'Store Front', to: 'Kitchen', date: '2023-10-27', status: 'In Transit', items: 10 },
      { id: 'TR-003', from: 'Main Warehouse', to: 'Store Front', date: '2023-10-28', status: 'Pending', items: 50 },
  ]);

  const [adjustments, setAdjustments] = useState([
      { id: 'ADJ-001', product: 'Signature Burger', type: 'Damaged', quantity: -5, date: '2023-10-25', reason: 'Freezer malfunction', user: 'Sarah Connor' },
      { id: 'ADJ-002', product: 'Cola Zero', type: 'Count Correction', quantity: +12, date: '2023-10-26', reason: 'Physical count mismatch', user: 'Mike Smith' },
      { id: 'ADJ-003', product: 'Vanilla Shake', type: 'Expired', quantity: -8, date: '2023-10-27', reason: 'Past expiry date', user: 'John Doe' },
  ]);

  const [recipes, setRecipes] = useState([
      { id: 'REC-001', name: 'Signature Burger', outputQty: 1, ingredients: [{ item: 'Beef Patty', qty: 1 }, { item: 'Burger Bun', qty: 1 }, { item: 'Lettuce', qty: 2 }], cost: 5.50 },
      { id: 'REC-002', name: 'Cheese Fries', outputQty: 1, ingredients: [{ item: 'Frozen Fries', qty: 150 }, { item: 'Cheese Sauce', qty: 50 }], cost: 2.00 },
      { id: 'REC-003', name: 'Vanilla Shake', outputQty: 1, ingredients: [{ item: 'Milk', qty: 200 }, { item: 'Vanilla Ice Cream', qty: 100 }, { item: 'Whipped Cream', qty: 30 }], cost: 2.50 },
  ]);

  const [showAddPOModal, setShowAddPOModal] = useState(false);
  const [showAddTransferModal, setShowAddTransferModal] = useState(false);
  const [showAddAdjustmentModal, setShowAddAdjustmentModal] = useState(false);
  const [showAddRecipeModal, setShowAddRecipeModal] = useState(false);

  // --- Helpers ---

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setEditForm(product);
  };

  const handleGenerateDescription = async (isNew: boolean) => {
    const name = isNew ? newProduct.name : editForm.name;
    if (!name) return;

    setIsGenerating(true);
    const desc = await generateProductDescription(name);
    alert(`AI Suggestion for ${name}: \n\n${desc}`);
    setIsGenerating(false);
  };

  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setEditForm(prev => ({ ...prev, image: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleNewImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setNewProduct(prev => ({ ...prev, image: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const generateBarcode = () => {
      // Simulate EAN-13 generation
      const prefix = '8' + Math.floor(Date.now() / 1000).toString().slice(-6); 
      const random = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
      const barcode = prefix + random;
      setNewProduct(prev => ({ ...prev, sku: barcode }));
  };

  const saveEdit = () => {
    if (editingId && editForm.id) {
      if (editForm.stock !== undefined && editForm.stock < 20) {
        if (onNotification) {
          onNotification('Low Stock Alert', `Low stock alert for ${editForm.name}.`, 'warning');
        }
      }
      onUpdateProduct(editForm as Product);
      setEditingId(null);
    }
  };

  const saveNewProduct = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const img = newProduct.image || 'https://picsum.photos/200/200?random=' + Math.floor(Math.random()*100);
    // Use scanned SKU or fallback to random
    const finalSku = newProduct.sku || 'NEW-' + Math.floor(Math.random()*1000);
    
    onAddProduct({ 
        ...newProduct, 
        id, 
        image: img, 
        sku: finalSku
    } as Product);
    setShowAddModal(false);
    setNewProduct({ name: '', price: 0, stock: 0, category: 'Food', image: '', sku: '' });
  };

  const handleImportCSV = () => {
      // Simulation
      if (onNotification) onNotification('Import Successful', 'Imported 124 items from inventory_backup.csv', 'success');
  };

  const handlePrintLabels = () => {
      if (onNotification) onNotification('Printing Started', 'Sent 45 barcode labels to printer.', 'info');
  };

  // --- Render Sections ---

  const renderItemsView = () => {
    const filteredProducts = products.filter(p => {
        const matchesStatus = itemFilter === 'all' || (itemFilter === 'low_stock' && p.stock < 20);
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        return matchesStatus && matchesCategory;
    });

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-6 border-b bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Item Management</h2>
                    <p className="text-sm md:text-base text-gray-500 mt-1">Track stock, edit details, and manage inventory.</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                    <button type="button" className="add-item-button ml-auto md:ml-0" onClick={() => setShowAddModal(true)}>
                        <span className="add-item-button__text">Add Item</span>
                        <span className="add-item-button__icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" stroke="currentColor" height="24" fill="none" className="svg">
                                <line y2="19" y1="5" x2="12" x1="12"></line>
                                <line y2="12" y1="12" x2="19" x1="5"></line>
                            </svg>
                        </span>
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="px-6 py-4 bg-white border-b space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">Status:</span>
                    <button 
                        onClick={() => setItemFilter('all')}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${itemFilter === 'all' ? 'bg-white border-brand-500 text-brand-700 shadow-sm' : 'border-transparent text-gray-600 hover:bg-white'}`}
                    >
                        All Items
                    </button>
                    <button 
                        onClick={() => setItemFilter('low_stock')}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium border transition flex items-center gap-2 ${itemFilter === 'low_stock' ? 'bg-red-50 border-red-200 text-red-700 shadow-sm' : 'border-transparent text-gray-600 hover:bg-white'}`}
                    >
                        <AlertTriangle className="w-4 h-4"/> Low Stock ({products.filter(p => p.stock < 20).length})
                    </button>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    <span className="text-sm font-bold text-gray-500 uppercase tracking-wider mr-2">Category:</span>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategoryFilter(cat)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition whitespace-nowrap ${
                                categoryFilter === cat 
                                ? 'bg-brand-600 text-white border-brand-600 shadow-sm' 
                                : 'bg-white border-gray-200 text-gray-600 hover:bg-white'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                    <button
                        onClick={() => setShowCategoryModal(true)}
                        className="px-4 py-1.5 rounded-full text-sm font-medium border border-dashed border-gray-300 text-gray-600 hover:border-brand-500 hover:text-brand-600 transition whitespace-nowrap flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4"/>
                        Manage Categories
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-4 md:p-6">
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-base min-w-[800px]">
                            <thead className="bg-white text-gray-600 font-medium border-b">
                                <tr>
                                    <th className="p-4 w-24">Image</th>
                                    <th className="p-4">Item Name</th>
                                    <th className="p-4">SKU / Barcode</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Price</th>
                                    <th className="p-4">Stock</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredProducts.map(product => (
                                    <tr key={product.id} className="hover:bg-white transition-colors">
                                        <td className="p-4 align-top">
                                            {editingId === product.id ? (
                                                <div className="flex flex-col gap-2 min-w-[120px]">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-12 h-12 bg-white rounded border overflow-hidden">
                                                            {(editForm.image || product.image) ? (
                                                                <img src={editForm.image || product.image} className="w-full h-full object-cover" alt="" />
                                                            ) : (
                                                                <ImageIcon className="w-6 h-6 text-gray-400 m-auto mt-3" />
                                                            )}
                                                        </div>
                                                        <label className="cursor-pointer bg-white hover:bg-white p-2 rounded text-gray-600 border">
                                                            <Upload className="w-4 h-4" />
                                                            <input type="file" className="hidden" accept="image/*" onChange={handleEditImageUpload} />
                                                        </label>
                                                    </div>
                                                    <input 
                                                        type="text" 
                                                        value={editForm.image || ''} 
                                                        onChange={e => setEditForm({...editForm, image: e.target.value})}
                                                        className="border rounded p-1.5 w-full text-sm"
                                                        placeholder="Image URL"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="w-12 h-12 bg-white rounded border overflow-hidden">
                                                    {product.image ? (
                                                        <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
                                                    ) : (
                                                        <ImageIcon className="w-6 h-6 text-gray-400 m-auto mt-3" />
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 font-bold text-gray-900 align-middle">
                                            {editingId === product.id ? (
                                                <input 
                                                    value={editForm.name} 
                                                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                                                    className="border rounded p-2 w-full text-base"
                                                />
                                            ) : product.name}
                                        </td>
                                        <td className="p-4 text-gray-500 align-middle font-mono text-sm">
                                            {editingId === product.id ? (
                                                <input 
                                                    value={editForm.sku} 
                                                    onChange={e => setEditForm({...editForm, sku: e.target.value})}
                                                    className="border rounded p-2 w-full text-base font-mono"
                                                />
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <ScanBarcode className="w-4 h-4 text-gray-400"/>
                                                    {product.sku}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 align-middle">
                                            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-semibold">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="p-4 align-middle font-medium">
                                            {editingId === product.id ? (
                                                <input 
                                                    type="number"
                                                    value={editForm.price} 
                                                    onChange={e => setEditForm({...editForm, price: parseFloat(e.target.value)})}
                                                    className="border rounded p-2 w-24 text-base"
                                                />
                                            ) : `₱${product.price.toFixed(2)}`}
                                        </td>
                                        <td className="p-4 align-middle">
                                            {editingId === product.id ? (
                                                <input 
                                                    type="number"
                                                    value={editForm.stock} 
                                                    onChange={e => setEditForm({...editForm, stock: parseInt(e.target.value)})}
                                                    className="border rounded p-2 w-24 text-base"
                                                />
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span className={`font-bold ${product.stock < 20 ? 'text-red-600' : 'text-green-600'}`}>
                                                        {product.stock}
                                                    </span>
                                                    {product.stock < 20 && <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse" />}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 text-right align-middle">
                                            {editingId === product.id ? (
                                                <button onClick={saveEdit} className="text-green-600 hover:text-green-800 p-2">
                                                    <Save className="w-6 h-6" />
                                                </button>
                                            ) : (
                                                <div className="flex justify-end gap-2">
                                                     <button 
                                                        onClick={() => {
                                                            setEditingId(null);
                                                            setEditForm(product);
                                                            handleGenerateDescription(false);
                                                        }}
                                                        className="text-purple-500 hover:text-purple-700 p-2"
                                                        title="Generate AI Marketing Copy"
                                                    >
                                                        <Sparkles className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => startEdit(product)} className="text-gray-400 hover:text-brand-600 p-2">
                                                        <Edit2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
  };

  const renderPurchaseOrders = () => (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Purchase Orders</h2>
                  <p className="text-sm md:text-base text-gray-500 mt-1">Manage supplier orders and incoming inventory.</p>
              </div>
              <button 
                  onClick={() => {
                      if (onNotification) onNotification('New Purchase Order', 'PO-1004 created as draft.', 'success');
                      setPurchaseOrders(prev => [...prev, { id: `PO-${1000 + prev.length + 1}`, supplier: 'New Supplier', date: new Date().toISOString().split('T')[0], status: 'Draft', total: 0, items: 0 }]);
                  }}
                  className="add-item-button"
              >
                  <span className="add-item-button__text">New Order</span>
                  <span className="add-item-button__icon"><Plus className="w-5 h-5" /></span>
              </button>
          </div>
          <div className="flex-1 overflow-auto p-4 md:p-6">
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                  <table className="w-full text-left text-base min-w-[700px]">
                      <thead className="bg-white text-gray-600 font-medium border-b">
                          <tr>
                              <th className="p-4">Order ID</th>
                              <th className="p-4">Supplier</th>
                              <th className="p-4">Date</th>
                              <th className="p-4">Items</th>
                              <th className="p-4">Total</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y">
                          {purchaseOrders.map(po => (
                              <tr key={po.id} className="hover:bg-gray-50 transition-colors">
                                  <td className="p-4 font-bold text-brand-600">{po.id}</td>
                                  <td className="p-4 font-medium text-gray-900">{po.supplier}</td>
                                  <td className="p-4 text-gray-500">{po.date}</td>
                                  <td className="p-4 text-gray-600">{po.items}</td>
                                  <td className="p-4 font-medium">₱{po.total.toFixed(2)}</td>
                                  <td className="p-4">
                                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                          po.status === 'Received' ? 'bg-green-100 text-green-700' :
                                          po.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                                          'bg-gray-100 text-gray-600'
                                      }`}>
                                          {po.status}
                                      </span>
                                  </td>
                                  <td className="p-4 text-right">
                                      <div className="flex justify-end gap-2">
                                          <button 
                                              onClick={() => {
                                                  if (po.status !== 'Received') {
                                                      setPurchaseOrders(prev => prev.map(p => p.id === po.id ? {...p, status: 'Received'} : p));
                                                      if (onNotification) onNotification('Order Received', `${po.id} marked as received.`, 'success');
                                                  }
                                              }}
                                              className="text-green-600 hover:text-green-800 p-2" 
                                              title="Mark as Received"
                                          >
                                              <CheckCircle className="w-5 h-5" />
                                          </button>
                                          <button className="text-gray-400 hover:text-brand-600 p-2" title="Edit">
                                              <Edit2 className="w-5 h-5" />
                                          </button>
                                      </div>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  const renderTransfers = () => (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Transfer Orders</h2>
                  <p className="text-sm md:text-base text-gray-500 mt-1">Move stock between locations.</p>
              </div>
              <button 
                  onClick={() => {
                      if (onNotification) onNotification('New Transfer', 'TR-004 created.', 'success');
                      setTransfers(prev => [...prev, { id: `TR-00${prev.length + 1}`, from: 'Main Warehouse', to: 'Store Front', date: new Date().toISOString().split('T')[0], status: 'Pending', items: 0 }]);
                  }}
                  className="add-item-button"
              >
                  <span className="add-item-button__text">New Transfer</span>
                  <span className="add-item-button__icon"><ArrowLeftRight className="w-5 h-5" /></span>
              </button>
          </div>
          <div className="flex-1 overflow-auto p-4 md:p-6">
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                  <table className="w-full text-left text-base min-w-[700px]">
                      <thead className="bg-white text-gray-600 font-medium border-b">
                          <tr>
                              <th className="p-4">Transfer ID</th>
                              <th className="p-4">From</th>
                              <th className="p-4">To</th>
                              <th className="p-4">Date</th>
                              <th className="p-4">Items</th>
                              <th className="p-4">Status</th>
                              <th className="p-4 text-right">Actions</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y">
                          {transfers.map(tr => (
                              <tr key={tr.id} className="hover:bg-gray-50 transition-colors">
                                  <td className="p-4 font-bold text-brand-600">{tr.id}</td>
                                  <td className="p-4 font-medium text-gray-900">{tr.from}</td>
                                  <td className="p-4 font-medium text-gray-900">{tr.to}</td>
                                  <td className="p-4 text-gray-500">{tr.date}</td>
                                  <td className="p-4 text-gray-600">{tr.items}</td>
                                  <td className="p-4">
                                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                          tr.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                          tr.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                                          'bg-yellow-100 text-yellow-700'
                                      }`}>
                                          {tr.status}
                                      </span>
                                  </td>
                                  <td className="p-4 text-right">
                                      <div className="flex justify-end gap-2">
                                          <button 
                                              onClick={() => {
                                                  if (tr.status !== 'Completed') {
                                                      setTransfers(prev => prev.map(t => t.id === tr.id ? {...t, status: 'Completed'} : t));
                                                      if (onNotification) onNotification('Transfer Complete', `${tr.id} completed.`, 'success');
                                                  }
                                              }}
                                              className="text-green-600 hover:text-green-800 p-2" 
                                              title="Mark Complete"
                                          >
                                              <CheckCircle className="w-5 h-5" />
                                          </button>
                                          <button className="text-gray-400 hover:text-brand-600 p-2" title="Edit">
                                              <Edit2 className="w-5 h-5" />
                                          </button>
                                      </div>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  const renderStockControl = () => (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Stock Adjustments</h2>
                  <p className="text-sm md:text-base text-gray-500 mt-1">Record damaged, expired, or count corrections.</p>
              </div>
              <button 
                  onClick={() => {
                      if (onNotification) onNotification('New Adjustment', 'ADJ-004 logged.', 'info');
                      setAdjustments(prev => [...prev, { id: `ADJ-00${prev.length + 1}`, product: 'New Product', type: 'Count Correction', quantity: 0, date: new Date().toISOString().split('T')[0], reason: 'Manual adjustment', user: 'Current User' }]);
                  }}
                  className="add-item-button"
              >
                  <span className="add-item-button__text">New Adjustment</span>
                  <span className="add-item-button__icon"><ClipboardList className="w-5 h-5" /></span>
              </button>
          </div>
          <div className="flex-1 overflow-auto p-4 md:p-6">
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                  <table className="w-full text-left text-base min-w-[800px]">
                      <thead className="bg-white text-gray-600 font-medium border-b">
                          <tr>
                              <th className="p-4">Adjustment ID</th>
                              <th className="p-4">Product</th>
                              <th className="p-4">Type</th>
                              <th className="p-4">Quantity</th>
                              <th className="p-4">Reason</th>
                              <th className="p-4">Date</th>
                              <th className="p-4">By</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y">
                          {adjustments.map(adj => (
                              <tr key={adj.id} className="hover:bg-gray-50 transition-colors">
                                  <td className="p-4 font-bold text-brand-600">{adj.id}</td>
                                  <td className="p-4 font-medium text-gray-900">{adj.product}</td>
                                  <td className="p-4">
                                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                          adj.type === 'Damaged' ? 'bg-red-100 text-red-700' :
                                          adj.type === 'Expired' ? 'bg-orange-100 text-orange-700' :
                                          'bg-blue-100 text-blue-700'
                                      }`}>
                                          {adj.type}
                                      </span>
                                  </td>
                                  <td className={`p-4 font-bold ${adj.quantity < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                      {adj.quantity > 0 ? '+' : ''}{adj.quantity}
                                  </td>
                                  <td className="p-4 text-gray-600">{adj.reason}</td>
                                  <td className="p-4 text-gray-500">{adj.date}</td>
                                  <td className="p-4 text-gray-600">{adj.user}</td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      </div>
  );

  const renderReports = () => {
      const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
      const lowStockCount = products.filter(p => p.stock < 20).length;
      const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
      const categoryBreakdown = products.reduce((acc, p) => {
          acc[p.category] = (acc[p.category] || 0) + p.stock;
          return acc;
      }, {} as Record<string, number>);

      return (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
              <div className="p-6 border-b bg-white">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Reports & History</h2>
                  <p className="text-sm md:text-base text-gray-500 mt-1">Inventory analytics and movement history.</p>
              </div>
              <div className="flex-1 overflow-auto p-4 md:p-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <div className="bg-white rounded-xl p-6 border shadow-sm">
                          <div className="text-sm text-gray-500 font-medium">Total Items</div>
                          <div className="text-3xl font-bold text-gray-900 mt-1">{products.length}</div>
                      </div>
                      <div className="bg-white rounded-xl p-6 border shadow-sm">
                          <div className="text-sm text-gray-500 font-medium">Total Stock Units</div>
                          <div className="text-3xl font-bold text-gray-900 mt-1">{totalStock.toLocaleString()}</div>
                      </div>
                      <div className="bg-white rounded-xl p-6 border shadow-sm">
                          <div className="text-sm text-gray-500 font-medium">Low Stock Items</div>
                          <div className="text-3xl font-bold text-red-600 mt-1">{lowStockCount}</div>
                      </div>
                      <div className="bg-white rounded-xl p-6 border shadow-sm">
                          <div className="text-sm text-gray-500 font-medium">Inventory Value</div>
                          <div className="text-3xl font-bold text-green-600 mt-1">₱{totalValue.toLocaleString()}</div>
                      </div>
                  </div>

                  {/* Category Breakdown */}
                  <div className="bg-white rounded-xl p-6 border shadow-sm mb-6">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Stock by Category</h3>
                      <div className="space-y-3">
                          {Object.entries(categoryBreakdown).map(([cat, count]) => (
                              <div key={cat} className="flex items-center gap-4">
                                  <div className="w-24 text-sm font-medium text-gray-600">{cat}</div>
                                  <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                                      <div 
                                          className="h-full bg-brand-500 rounded-full transition-all"
                                          style={{ width: `${(count / totalStock) * 100}%` }}
                                      />
                                  </div>
                                  <div className="w-16 text-right text-sm font-bold text-gray-900">{count}</div>
                              </div>
                          ))}
                      </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-white rounded-xl p-6 border shadow-sm">
                      <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
                      <div className="space-y-3">
                          {adjustments.slice(0, 5).map(adj => (
                              <div key={adj.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                  <div className="flex items-center gap-3">
                                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${adj.quantity < 0 ? 'bg-red-100' : 'bg-green-100'}`}>
                                          {adj.quantity < 0 ? <AlertTriangle className="w-5 h-5 text-red-600" /> : <CheckCircle className="w-5 h-5 text-green-600" />}
                                      </div>
                                      <div>
                                          <div className="font-medium text-gray-900">{adj.product}</div>
                                          <div className="text-sm text-gray-500">{adj.type} - {adj.reason}</div>
                                      </div>
                                  </div>
                                  <div className="text-right">
                                      <div className={`font-bold ${adj.quantity < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                          {adj.quantity > 0 ? '+' : ''}{adj.quantity}
                                      </div>
                                      <div className="text-sm text-gray-500">{adj.date}</div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      );
  };

  const renderProduction = () => (
      <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-6 border-b bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Production & Recipes</h2>
                  <p className="text-sm md:text-base text-gray-500 mt-1">Manage recipes and production runs.</p>
              </div>
              <button 
                  onClick={() => {
                      if (onNotification) onNotification('New Recipe', 'Recipe template created.', 'success');
                      setRecipes(prev => [...prev, { id: `REC-00${prev.length + 1}`, name: 'New Recipe', outputQty: 1, ingredients: [], cost: 0 }]);
                  }}
                  className="add-item-button"
              >
                  <span className="add-item-button__text">New Recipe</span>
                  <span className="add-item-button__icon"><Factory className="w-5 h-5" /></span>
              </button>
          </div>
          <div className="flex-1 overflow-auto p-4 md:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recipes.map(recipe => (
                      <div key={recipe.id} className="bg-white rounded-xl p-6 border shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-start mb-4">
                              <div>
                                  <h3 className="font-bold text-lg text-gray-900">{recipe.name}</h3>
                                  <p className="text-sm text-gray-500">{recipe.id}</p>
                              </div>
                              <button className="text-gray-400 hover:text-brand-600 p-1">
                                  <Edit2 className="w-4 h-4" />
                              </button>
                          </div>
                          <div className="space-y-2 mb-4">
                              <div className="text-sm font-medium text-gray-600">Ingredients:</div>
                              {recipe.ingredients.map((ing, idx) => (
                                  <div key={idx} className="flex justify-between text-sm">
                                      <span className="text-gray-700">{ing.item}</span>
                                      <span className="text-gray-500">{ing.qty}g</span>
                                  </div>
                              ))}
                          </div>
                          <div className="flex justify-between items-center pt-4 border-t">
                              <div>
                                  <span className="text-sm text-gray-500">Cost:</span>
                                  <span className="ml-2 font-bold text-gray-900">₱{recipe.cost.toFixed(2)}</span>
                              </div>
                              <button 
                                  onClick={() => {
                                      if (onNotification) onNotification('Production Started', `Producing 1x ${recipe.name}`, 'info');
                                  }}
                                  className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700"
                              >
                                  Produce
                              </button>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>
  );

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Main Content Area */}
      {currentView === 'items' && renderItemsView()}
      {currentView === 'purchase_orders' && renderPurchaseOrders()}
      {currentView === 'adjustments' && renderStockControl()}
      {currentView === 'transfers' && renderTransfers()}
      {currentView === 'reports' && renderReports()}
      {currentView === 'production' && renderProduction()}

       {/* Add Product Modal (Responsive: Fullscreen on Mobile, Card on Desktop) */}
       {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-xl shadow-xl flex flex-col animate-slide-up overflow-hidden">
                <div className="p-6 md:p-8 border-b flex justify-between items-center bg-white sticky top-0 z-10">
                    <h2 className="text-2xl font-bold">Add New Product</h2>
                    <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-6 h-6 text-gray-500"/>
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-5">
                    <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Product Name</label>
                        <div className="flex gap-3">
                            <input 
                                type="text" 
                                className="flex-1 border rounded-lg p-3 text-base"
                                value={newProduct.name}
                                onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                            />
                            <button 
                                onClick={() => handleGenerateDescription(true)}
                                className="bg-purple-100 text-purple-700 p-3 rounded-lg hover:bg-purple-200 flex-shrink-0"
                                title="Get AI Help"
                            >
                                {isGenerating ? <div className="animate-spin w-6 h-6 border-2 border-purple-700 border-t-transparent rounded-full"/> : <Sparkles className="w-6 h-6"/>}
                            </button>
                        </div>
                    </div>

                    {/* Barcode / SKU Field */}
                    <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Barcode / SKU</label>
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <ScanBarcode className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"/>
                                <input 
                                    type="text" 
                                    className="w-full border rounded-lg pl-10 pr-3 py-3 text-base font-mono"
                                    placeholder="Scan or enter barcode"
                                    value={newProduct.sku}
                                    onChange={e => setNewProduct({...newProduct, sku: e.target.value})}
                                />
                            </div>
                            <button 
                                onClick={generateBarcode}
                                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 border font-medium flex items-center gap-2 flex-shrink-0"
                                title="Generate Random Barcode"
                            >
                                <RefreshCw className="w-4 h-4"/> <span className="hidden sm:inline">Generate</span>
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Use a scanner to input directly.</p>
                    </div>

                     <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Product Image</label>
                        <div className="flex flex-col sm:flex-row gap-3">
                             <div className="flex-1">
                                 <input 
                                    type="text" 
                                    className="w-full border rounded-lg p-3 text-base"
                                    placeholder="Enter Image URL or Upload"
                                    value={newProduct.image || ''}
                                    onChange={e => setNewProduct({...newProduct, image: e.target.value})}
                                />
                             </div>
                             <label className="cursor-pointer bg-white hover:bg-white px-4 py-3 sm:py-2 rounded-lg border flex items-center justify-center gap-2 text-base font-medium text-gray-700">
                                <Upload className="w-5 h-5"/>
                                <span>Upload</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleNewImageUpload} />
                             </label>
                        </div>
                        {newProduct.image && (
                            <div className="mt-3 w-20 h-20 bg-white rounded border overflow-hidden">
                                <img src={newProduct.image} className="w-full h-full object-cover" alt="Preview"/>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Price</label>
                            <input 
                                type="number" 
                                className="w-full border rounded-lg p-3 text-base"
                                value={newProduct.price}
                                onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Stock</label>
                            <input 
                                type="number" 
                                className="w-full border rounded-lg p-3 text-base"
                                value={newProduct.stock}
                                onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value)})}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Category</label>
                         <select 
                            className="w-full border rounded-lg p-3 text-base bg-white"
                            value={newProduct.category}
                            onChange={e => setNewProduct({...newProduct, category: e.target.value})}
                         >
                             {customCategories.map(cat => (
                                 <option key={cat} value={cat}>{cat}</option>
                             ))}
                         </select>
                    </div>
                </div>
                
                <div className="p-6 md:p-8 border-t bg-gray-50 flex gap-4">
                    <button onClick={() => setShowAddModal(false)} className="flex-1 py-3 text-gray-600 hover:bg-white border rounded-lg text-base font-medium bg-white">Cancel</button>
                    <button onClick={saveNewProduct} className="flex-1 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-base font-bold shadow-sm">Add Product</button>
                </div>
            </div>
        </div>
      )}

      {/* Category Management Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-scale-up">
                <div className="p-6 md:p-8 border-b">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                                <Package className="w-7 h-7 text-brand-600"/>
                                Manage Categories
                            </h3>
                            <p className="text-gray-500 mt-1">Add, edit, or remove product categories</p>
                        </div>
                        <button onClick={() => setShowCategoryModal(false)} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition">
                            <X className="w-6 h-6"/>
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-auto p-6 md:p-8 space-y-6">
                    {/* Add New Category */}
                    <div className="bg-gradient-to-r from-brand-50 to-blue-50 p-6 rounded-xl border-2 border-brand-200">
                        <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-brand-600"/>
                            Add New Category
                        </h4>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                placeholder="Enter category name..."
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter' && newCategoryName.trim()) {
                                        if (!customCategories.includes(newCategoryName.trim())) {
                                            setCustomCategories([...customCategories, newCategoryName.trim()]);
                                            setNewCategoryName('');
                                            if (onNotification) onNotification('Category Added', `${newCategoryName.trim()} has been added to categories.`, 'success');
                                        } else {
                                            if (onNotification) onNotification('Duplicate Category', 'This category already exists.', 'warning');
                                        }
                                    }
                                }}
                                className="flex-1 border-2 border-brand-300 rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                            />
                            <button
                                onClick={() => {
                                    if (newCategoryName.trim()) {
                                        if (!customCategories.includes(newCategoryName.trim())) {
                                            setCustomCategories([...customCategories, newCategoryName.trim()]);
                                            setNewCategoryName('');
                                            if (onNotification) onNotification('Category Added', `${newCategoryName.trim()} has been added to categories.`, 'success');
                                        } else {
                                            if (onNotification) onNotification('Duplicate Category', 'This category already exists.', 'warning');
                                        }
                                    }
                                }}
                                className="px-6 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-bold transition flex items-center gap-2 shadow-md hover:shadow-lg"
                            >
                                <Plus className="w-5 h-5"/>
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Existing Categories */}
                    <div>
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Existing Categories ({customCategories.length})</h4>
                        <div className="space-y-2">
                            {customCategories.map((category, index) => {
                                const productCount = products.filter(p => p.category === category).length;
                                return (
                                    <div key={category} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center text-white font-bold shadow-sm">
                                                {category.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-lg">{category}</p>
                                                <p className="text-sm text-gray-500">{productCount} product{productCount !== 1 ? 's' : ''}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (productCount > 0) {
                                                    if (onNotification) onNotification('Cannot Delete', `${category} has ${productCount} products. Reassign them first.`, 'warning');
                                                } else {
                                                    setCustomCategories(customCategories.filter(c => c !== category));
                                                    if (onNotification) onNotification('Category Removed', `${category} has been removed.`, 'info');
                                                }
                                            }}
                                            className="opacity-0 group-hover:opacity-100 transition p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                            title={productCount > 0 ? 'Cannot delete - has products' : 'Delete category'}
                                        >
                                            <X className="w-5 h-5"/>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8 border-t bg-gray-50 flex gap-4">
                    <button onClick={() => setShowCategoryModal(false)} className="flex-1 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-base font-bold shadow-sm">Done</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;