import React, { useState } from 'react';
import { CompanySettings, CFDSettings } from '../../shared/types';
import { 
    Save, Building2, Monitor, Plus, Trash2, Image, Video, Upload, 
    LayoutTemplate, Smartphone, Check, Settings as SettingsIcon,
    ScrollText, Server, ShieldCheck, FileCheck, ArrowRightLeft, Package,
    Users, TrendingUp, MapPin, Edit, Eye, Power, BarChart3, Layers,
    RefreshCw, Download, AlertCircle, CheckCircle2, Clock, Wallet,
    DollarSign, Receipt, Printer, Usb, Zap, Bell, Lock
} from 'lucide-react';

interface SettingsProps {
    companySettings: CompanySettings;
    cfdSettings: CFDSettings;
    onUpdateCompany: (settings: CompanySettings) => void;
    onUpdateCFD: (settings: CFDSettings) => void;
    onNotification: (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

type SettingsTab = 'company' | 'cfd' | 'bir' | 'stores' | 'cash_drawer';

const Settings: React.FC<SettingsProps> = ({ 
    companySettings, 
    cfdSettings, 
    onUpdateCompany, 
    onUpdateCFD,
    onNotification 
}) => {
    const [activeTab, setActiveTab] = useState<SettingsTab>('company');
    
    // Local state for forms to handle inputs before saving
    const [localCompany, setLocalCompany] = useState<CompanySettings>(companySettings);
    const [localCFD, setLocalCFD] = useState<CFDSettings>(cfdSettings);

    // Multi-store management state
    const [stores, setStores] = useState([
        { id: '1', name: 'Main Branch', location: '123 Main St, Cityville', isActive: true, revenue: 125400, orders: 1245, employees: 12, customers: 856, manager: 'John Doe', phone: '(555) 123-4567', email: 'main@bigstop.com' },
        { id: '2', name: 'Downtown Store', location: '456 Commerce Ave, Downtown', isActive: true, revenue: 98200, orders: 892, employees: 8, customers: 623, manager: 'Jane Smith', phone: '(555) 234-5678', email: 'downtown@bigstop.com' },
        { id: '3', name: 'Mall Kiosk', location: 'Metro Mall, 3rd Floor', isActive: true, revenue: 67800, orders: 678, employees: 5, customers: 445, manager: 'Mike Johnson', phone: '(555) 345-6789', email: 'mall@bigstop.com' },
    ]);
    const [showAddStoreModal, setShowAddStoreModal] = useState(false);
    const [showStoreDetailsModal, setShowStoreDetailsModal] = useState(false);
    const [selectedStore, setSelectedStore] = useState<any>(null);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [newStore, setNewStore] = useState({ name: '', location: '', manager: '', phone: '', email: '' });

    // Cash Drawer Settings State
    const [cashDrawerSettings, setCashDrawerSettings] = useState({
        autoOpen: true,
        openOnSale: true,
        openOnRefund: false,
        printerPort: 'COM3',
        kickCode: '27,112,0,50,250',
        testMode: false,
        connectionType: 'serial' as 'serial' | 'usb' | 'network',
        networkAddress: '',
        enableSound: true,
        warningThreshold: 5000,
        requireManagerOverride: true
    });

    // Helper for media form
    const [newMediaUrl, setNewMediaUrl] = useState('');
    const [newMediaType, setNewMediaType] = useState<'image' | 'video'>('image');

    const handleSaveCompany = () => {
        onUpdateCompany(localCompany);
        onNotification('Settings Saved', 'Company details updated successfully.', 'success');
    };

    const handleSaveCFD = () => {
        onUpdateCFD(localCFD);
        onNotification('Settings Saved', 'Customer display configuration updated.', 'success');
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLocalCompany(prev => ({ ...prev, logoUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const addMedia = () => {
        if (!newMediaUrl) return;
        const newItem = {
            id: Math.random().toString(36).substr(2, 9),
            type: newMediaType,
            url: newMediaUrl,
            duration: 10,
            title: `Media ${localCFD.idleMedia.length + 1}`
        };
        setLocalCFD(prev => ({
            ...prev,
            idleMedia: [...prev.idleMedia, newItem]
        }));
        setNewMediaUrl('');
    };

    const removeMedia = (id: string) => {
        setLocalCFD(prev => ({
            ...prev,
            idleMedia: prev.idleMedia.filter(m => m.id !== id)
        }));
    };

    return (
        <div className="h-full flex flex-col md:flex-row bg-white">
            {/* Settings Sidebar */}
            <div className="bg-white border-b md:border-b-0 md:border-r flex flex-row md:flex-col md:w-64 md:h-full flex-shrink-0 overflow-x-auto md:overflow-visible">
                <div className="p-4 hidden md:block border-b">
                    <h2 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                        <SettingsIcon className="w-5 h-5 text-brand-600"/> Settings
                    </h2>
                </div>
                <div className="flex md:flex-col p-2 space-x-2 md:space-x-0 md:space-y-1 min-w-max">
                    <button
                        onClick={() => setActiveTab('company')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors whitespace-nowrap ${
                            activeTab === 'company' 
                            ? 'bg-brand-50 text-brand-700' 
                            : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <Building2 className="w-5 h-5" />
                        Company Settings
                    </button>
                    <button
                        onClick={() => setActiveTab('stores')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors whitespace-nowrap ${
                            activeTab === 'stores' 
                            ? 'bg-brand-50 text-brand-700' 
                            : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <Building2 className="w-5 h-5" />
                        Multi-Store
                    </button>
                    <button
                        onClick={() => setActiveTab('bir')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors whitespace-nowrap ${
                            activeTab === 'bir' 
                            ? 'bg-brand-50 text-brand-700' 
                            : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <ScrollText className="w-5 h-5" />
                        BIR / Tax Settings
                    </button>
                    <button
                        onClick={() => setActiveTab('cfd')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors whitespace-nowrap ${
                            activeTab === 'cfd' 
                            ? 'bg-brand-50 text-brand-700' 
                            : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <Monitor className="w-5 h-5" />
                        Customer Display (CFD)
                    </button>
                    <button
                        onClick={() => setActiveTab('cash_drawer')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors whitespace-nowrap ${
                            activeTab === 'cash_drawer' 
                            ? 'bg-brand-50 text-brand-700' 
                            : 'text-gray-600 hover:bg-white'
                        }`}
                    >
                        <Wallet className="w-5 h-5" />
                        Cash Drawer
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-4 md:p-8">
                {activeTab === 'company' && (
                    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">Company Profile</h2>
                                <p className="text-base text-gray-500 mt-1">Manage your business details and branding.</p>
                            </div>
                            <button 
                                onClick={handleSaveCompany}
                                className="bg-brand-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-700 transition text-base w-full md:w-auto justify-center"
                            >
                                <Save className="w-5 h-5"/> Save Changes
                            </button>
                        </div>

                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3">Branding & Logo</h3>
                            
                            <div>
                                <label className="block text-base font-medium text-gray-700 mb-3">Company Logo</label>
                                <div className="p-5 border-2 border-dashed border-gray-300 rounded-xl bg-white hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-col md:flex-row gap-6 items-center">
                                        <div className="relative group">
                                            <div className="w-[170px] h-[80px] bg-white border rounded-lg flex items-center justify-center overflow-hidden shadow-sm">
                                                {localCompany.logoUrl ? (
                                                    <img src={localCompany.logoUrl} alt="Company Logo" className="w-full h-full object-contain" />
                                                ) : (
                                                    <div className="text-center text-gray-400">
                                                        <Image className="w-8 h-8 mx-auto mb-1 opacity-50"/>
                                                        <span className="text-xs font-medium">170 x 80 px</span>
                                                    </div>
                                                )}
                                            </div>
                                            {localCompany.logoUrl && (
                                                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button 
                                                        onClick={() => setLocalCompany({...localCompany, logoUrl: ''})}
                                                        className="text-white bg-red-500 p-1.5 rounded-full hover:bg-red-600 shadow-sm"
                                                        title="Remove Logo"
                                                    >
                                                        <Trash2 className="w-4 h-4"/>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="flex-1 w-full">
                                            <div className="flex gap-2 mb-3">
                                                <input 
                                                    type="text" 
                                                    value={localCompany.logoUrl || ''}
                                                    onChange={(e) => setLocalCompany({...localCompany, logoUrl: e.target.value})}
                                                    className="flex-1 border rounded-lg p-2.5 text-base focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                                                    placeholder="Enter Logo URL or upload..."
                                                />
                                                <label className="cursor-pointer bg-white border border-gray-300 text-gray-700 px-4 py-2.5 rounded-lg font-medium hover:bg-gray-50 flex items-center gap-2 shadow-sm transition-colors">
                                                    <Upload className="w-4 h-4"/>
                                                    <span className="hidden sm:inline">Upload</span>
                                                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                                </label>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                Optimal dimensions: <span className="font-bold text-gray-800">170 x 80 pixels</span>. 
                                                Supports PNG, JPG, SVG.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3">Business Details</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Company Name</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.name}
                                        onChange={(e) => setLocalCompany({...localCompany, name: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Phone Number</label>
                                    <input 
                                        type="tel" 
                                        value={localCompany.phone}
                                        onChange={(e) => setLocalCompany({...localCompany, phone: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">Address</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.address}
                                        onChange={(e) => setLocalCompany({...localCompany, address: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">Email Address</label>
                                    <input 
                                        type="email" 
                                        value={localCompany.email}
                                        onChange={(e) => setLocalCompany({...localCompany, email: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t">
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Tax Rate (%)</label>
                                    <input 
                                        type="number" 
                                        value={localCompany.taxRate}
                                        onChange={(e) => setLocalCompany({...localCompany, taxRate: parseFloat(e.target.value)})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Currency Symbol</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.currency}
                                        onChange={(e) => setLocalCompany({...localCompany, currency: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'bir' && (
                    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">BIR Compliance</h2>
                                <p className="text-base text-gray-500 mt-1">Configure tax and machine details for official receipts.</p>
                            </div>
                            <button 
                                onClick={handleSaveCompany}
                                className="bg-brand-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-700 transition text-base w-full md:w-auto justify-center"
                            >
                                <Save className="w-5 h-5"/> Save Configuration
                            </button>
                        </div>

                        {/* Taxpayer Details */}
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                <ScrollText className="w-5 h-5 text-gray-600"/> Receipt Header Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">Registered Trade Name</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.tradeName || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, tradeName: e.target.value})}
                                        placeholder="e.g. JUAN'S COFFEE SHOP"
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">VAT Type</label>
                                    <select 
                                        value={localCompany.vatType || 'VAT REG'}
                                        onChange={(e) => setLocalCompany({...localCompany, vatType: e.target.value as any})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    >
                                        <option value="VAT REG">VAT Registered</option>
                                        <option value="NON-VAT">Non-VAT</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Tax Identification No. (TIN)</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.tin || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, tin: e.target.value})}
                                        placeholder="000-000-000-00000"
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Machine Details */}
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                <Server className="w-5 h-5 text-gray-600"/> Machine Identification
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Serial Number (SN)</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.serialNumber || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, serialNumber: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Machine ID (MIN)</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.minNumber || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, minNumber: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Provider Accreditation */}
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-gray-600"/> Provider Accreditation (Footer)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">System Provider Name</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.providerName || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, providerName: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">Provider Address</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.providerAddress || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, providerAddress: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Provider TIN</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.providerTin || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, providerTin: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Accreditation No.</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.accreditationNo || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, accreditationNo: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Date Issued</label>
                                    <input 
                                        type="date" 
                                        value={localCompany.accreditationDateIssued || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, accreditationDateIssued: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Valid Until</label>
                                    <input 
                                        type="date" 
                                        value={localCompany.accreditationValidUntil || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, accreditationValidUntil: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* PTU Details */}
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-6">
                            <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                <FileCheck className="w-5 h-5 text-gray-600"/> Permit to Use (PTU)
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-base font-medium text-gray-700 mb-2">PTU Number</label>
                                    <input 
                                        type="text" 
                                        value={localCompany.ptuNumber || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, ptuNumber: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Date Issued</label>
                                    <input 
                                        type="date" 
                                        value={localCompany.ptuDateIssued || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, ptuDateIssued: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Valid Until</label>
                                    <input 
                                        type="date" 
                                        value={localCompany.ptuValidUntil || ''}
                                        onChange={(e) => setLocalCompany({...localCompany, ptuValidUntil: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'cfd' && (
                    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">Customer Facing Display (CFD)</h2>
                                <p className="text-base text-gray-500 mt-1">Manage advertisements and layout for the customer secondary screen.</p>
                            </div>
                            <button 
                                onClick={handleSaveCFD}
                                className="bg-brand-600 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-700 transition text-base w-full md:w-auto justify-center"
                            >
                                <Save className="w-5 h-5"/> Save Configuration
                            </button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* General CFD Config */}
                            <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-5 h-fit">
                                <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                    <LayoutTemplate className="w-6 h-6 text-gray-600"/> Display Options
                                </h3>

                                <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
                                    <span className="font-medium text-gray-700 text-base">Enable CFD</span>
                                    <button 
                                        onClick={() => setLocalCFD({...localCFD, enabled: !localCFD.enabled})}
                                        className={`w-14 h-7 rounded-full p-1 transition-colors duration-200 ease-in-out ${localCFD.enabled ? 'bg-brand-600' : 'bg-gray-300'}`}
                                    >
                                        <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${localCFD.enabled ? 'translate-x-7' : 'translate-x-0'}`}></div>
                                    </button>
                                </div>

                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-3">Screen Layout</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div 
                                            onClick={() => setLocalCFD({...localCFD, layout: 'standard'})}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition ${localCFD.layout === 'standard' ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-brand-300'}`}
                                        >
                                            <div className="aspect-video bg-gray-200 rounded mb-2 flex items-center justify-center text-sm text-gray-500">Full Media</div>
                                            <div className="text-center text-base font-medium">Standard</div>
                                        </div>
                                        <div 
                                            onClick={() => setLocalCFD({...localCFD, layout: 'split'})}
                                            className={`border-2 rounded-lg p-4 cursor-pointer transition ${localCFD.layout === 'split' ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-brand-300'}`}
                                        >
                                            <div className="aspect-video bg-gray-200 rounded mb-2 flex">
                                                <div className="w-2/3 border-r border-white flex items-center justify-center text-xs text-gray-500">Cart</div>
                                                <div className="w-1/3 bg-gray-300 flex items-center justify-center text-xs text-gray-600">Ad</div>
                                            </div>
                                            <div className="text-center text-base font-medium">Split Screen</div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Welcome Message</label>
                                    <input 
                                        type="text" 
                                        value={localCFD.welcomeMessage}
                                        onChange={(e) => setLocalCFD({...localCFD, welcomeMessage: e.target.value})}
                                        className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                        placeholder="Welcome to BigStop!"
                                    />
                                </div>
                            </div>

                            {/* Advertisement Media Playlist */}
                            <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border space-y-5">
                                <h3 className="font-bold text-xl text-gray-800 border-b pb-3 flex items-center gap-2">
                                    <Monitor className="w-6 h-6 text-gray-600"/> Advertisement Playlist
                                </h3>
                                <p className="text-sm text-gray-500">Videos and pictures displayed when idle or during transactions.</p>

                                <div className="space-y-4">
                                    <div className="flex flex-col md:flex-row gap-3">
                                        <select 
                                            value={newMediaType}
                                            onChange={(e) => setNewMediaType(e.target.value as 'image'|'video')}
                                            className="border rounded-lg p-3 bg-white text-base"
                                        >
                                            <option value="image">Image</option>
                                            <option value="video">Video</option>
                                        </select>
                                        <input 
                                            type="text"
                                            value={newMediaUrl}
                                            onChange={(e) => setNewMediaUrl(e.target.value)}
                                            placeholder="Enter Media URL..."
                                            className="flex-1 border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                                        />
                                        <button 
                                            onClick={addMedia}
                                            className="bg-gray-800 text-white p-3 rounded-lg hover:bg-black transition w-full md:w-auto flex justify-center items-center"
                                        >
                                            <Plus className="w-5 h-5"/>
                                        </button>
                                    </div>
                                    
                                    <div className="bg-white rounded-lg border max-h-[300px] overflow-y-auto divide-y">
                                        {localCFD.idleMedia.length === 0 ? (
                                            <div className="p-8 text-center text-gray-400 text-base">
                                                No media added. Add images or videos for the idle screen.
                                            </div>
                                        ) : (
                                            localCFD.idleMedia.map((media, idx) => (
                                                <div key={media.id} className="p-4 flex items-center gap-4 hover:bg-white group">
                                                    <span className="text-gray-400 font-mono text-sm">{idx + 1}</span>
                                                    <div className="w-12 h-12 bg-gray-200 rounded overflow-hidden flex-shrink-0 flex items-center justify-center">
                                                        {media.type === 'image' ? (
                                                            <img src={media.url} alt="" className="w-full h-full object-cover"/>
                                                        ) : (
                                                            <Video className="w-6 h-6 text-gray-500"/>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-base font-medium truncate">{media.title}</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-xs uppercase bg-gray-200 px-1.5 py-0.5 rounded text-gray-600">{media.type}</span>
                                                            <span className="text-xs text-gray-400">{media.duration}s</span>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        onClick={() => removeMedia(media.id)}
                                                        className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 className="w-5 h-5"/>
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Multi-Store Management Tab */}
                {activeTab === 'stores' && (
                    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">Multi-Store Management</h2>
                                <p className="text-base text-gray-500 mt-1">Grow your business from one to hundreds of stores</p>
                            </div>
                            <div className="flex gap-3 w-full md:w-auto">
                                <button 
                                    onClick={() => setShowTransferModal(true)}
                                    className="flex-1 md:flex-none bg-white border-2 border-brand-600 text-brand-600 px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-50 transition text-base justify-center"
                                >
                                    <ArrowRightLeft className="w-5 h-5"/> Transfer Items
                                </button>
                                <button 
                                    onClick={() => setShowAddStoreModal(true)}
                                    className="flex-1 md:flex-none bg-brand-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-700 transition text-base justify-center"
                                >
                                    <Plus className="w-5 h-5"/> Add Store
                                </button>
                            </div>
                        </div>

                        {/* Key Features */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
                                    <BarChart3 className="w-6 h-6 text-white"/>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">Analytics</h3>
                                <p className="text-sm text-gray-600">Compare performance across locations</p>
                            </div>
                            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                                    <Layers className="w-6 h-6 text-white"/>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">Inventory Sync</h3>
                                <p className="text-sm text-gray-600">Track stock levels in real-time</p>
                            </div>
                            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4">
                                    <ArrowRightLeft className="w-6 h-6 text-white"/>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">Transfers</h3>
                                <p className="text-sm text-gray-600">Move inventory between stores</p>
                            </div>
                            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border border-orange-200">
                                <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-4">
                                    <Users className="w-6 h-6 text-white"/>
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">Staff Access</h3>
                                <p className="text-sm text-gray-600">Assign employees to stores</p>
                            </div>
                        </div>

                        {/* Store Performance Comparison */}
                        <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-xl text-gray-800">Store Performance Overview</h3>
                                <button className="flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium">
                                    <RefreshCw className="w-4 h-4"/>
                                    Sync All
                                </button>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="p-4 font-bold text-gray-700">Store</th>
                                            <th className="p-4 font-bold text-gray-700">Manager</th>
                                            <th className="p-4 font-bold text-gray-700">Contact</th>
                                            <th className="p-4 font-bold text-gray-700">Revenue</th>
                                            <th className="p-4 font-bold text-gray-700">Orders</th>
                                            <th className="p-4 font-bold text-gray-700">Staff</th>
                                            <th className="p-4 font-bold text-gray-700 text-center">Status</th>
                                            <th className="p-4 font-bold text-gray-700 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {stores.map((store, index) => (
                                            <tr key={store.id} className="hover:bg-gray-50 transition-colors animate-fade-in-up" style={{animationDelay: `${index * 0.1}s`}}>
                                                <td className="p-4">
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-10 h-10 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0">
                                                            {store.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900">{store.name}</p>
                                                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                                                                <MapPin className="w-3 h-3"/>
                                                                {store.location}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium text-sm">
                                                            {store.manager.split(' ').map((n: string) => n[0]).join('')}
                                                        </div>
                                                        <span className="text-gray-900 font-medium">{store.manager}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="text-sm">
                                                        <p className="text-gray-900">{store.phone}</p>
                                                        <p className="text-gray-500">{store.email}</p>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className="font-bold text-green-600">₱{store.revenue.toLocaleString()}</span>
                                                </td>
                                                <td className="p-4 font-medium text-gray-900">{store.orders.toLocaleString()}</td>
                                                <td className="p-4">
                                                    <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm font-medium">
                                                        <Users className="w-3 h-3"/>
                                                        {store.employees}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-center">
                                                    {store.isActive ? (
                                                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                                                            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                                            Inactive
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button 
                                                            onClick={() => {
                                                                setSelectedStore(store);
                                                                setShowStoreDetailsModal(true);
                                                            }}
                                                            className="text-brand-600 hover:bg-brand-50 p-2 rounded-lg transition"
                                                            title="View Details"
                                                        >
                                                            <Eye className="w-4 h-4"/>
                                                        </button>
                                                        <button 
                                                            className="text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition"
                                                            title="Edit Store"
                                                        >
                                                            <Edit className="w-4 h-4"/>
                                                        </button>
                                                        <button 
                                                            onClick={() => {
                                                                setStores(stores.map(s => 
                                                                    s.id === store.id ? {...s, isActive: !s.isActive} : s
                                                                ));
                                                                onNotification(
                                                                    store.isActive ? 'Store Deactivated' : 'Store Activated',
                                                                    `${store.name} is now ${store.isActive ? 'inactive' : 'active'}`,
                                                                    'info'
                                                                );
                                                            }}
                                                            className={`${store.isActive ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'} p-2 rounded-lg transition`}
                                                            title={store.isActive ? 'Deactivate' : 'Activate'}
                                                        >
                                                            <Power className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Total Summary */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-gray-500 text-sm">Total Stores</p>
                                    <Building2 className="w-5 h-5 text-gray-400"/>
                                </div>
                                <p className="text-3xl font-bold text-gray-900">{stores.length}</p>
                                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3"/>
                                    {stores.filter(s => s.isActive).length} active
                                </p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-gray-500 text-sm">Total Revenue</p>
                                    <TrendingUp className="w-5 h-5 text-gray-400"/>
                                </div>
                                <p className="text-3xl font-bold text-green-600">₱{stores.reduce((sum, s) => sum + s.revenue, 0).toLocaleString()}</p>
                                <p className="text-xs text-gray-500 mt-1">Across all locations</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-gray-500 text-sm">Total Orders</p>
                                    <Package className="w-5 h-5 text-gray-400"/>
                                </div>
                                <p className="text-3xl font-bold text-gray-900">{stores.reduce((sum, s) => sum + s.orders, 0).toLocaleString()}</p>
                                <p className="text-xs text-gray-500 mt-1">Combined sales</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-gray-500 text-sm">Total Staff</p>
                                    <Users className="w-5 h-5 text-gray-400"/>
                                </div>
                                <p className="text-3xl font-bold text-gray-900">{stores.reduce((sum, s) => sum + s.employees, 0)}</p>
                                <p className="text-xs text-gray-500 mt-1">Team members</p>
                            </div>
                        </div>

                        {/* Recent Activity & Pending Actions */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-gray-600"/>
                                    Recent Transfer Requests
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0"/>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900 text-sm">Downtown → Main Branch</p>
                                            <p className="text-xs text-gray-600">50x Coffee Beans (Pending)</p>
                                        </div>
                                        <button className="text-brand-600 hover:text-brand-700 text-sm font-medium">
                                            Approve
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0"/>
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900 text-sm">Main → Mall Kiosk</p>
                                            <p className="text-xs text-gray-600">100x Paper Cups (Completed)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl border shadow-sm">
                                <h3 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2">
                                    <Package className="w-5 h-5 text-gray-600"/>
                                    Low Stock Alerts
                                </h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                                        <div>
                                            <p className="font-medium text-gray-900 text-sm">Main Branch</p>
                                            <p className="text-xs text-gray-600">5 items below threshold</p>
                                        </div>
                                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                                            Review
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200">
                                        <div>
                                            <p className="font-medium text-gray-900 text-sm">Downtown Store</p>
                                            <p className="text-xs text-gray-600">3 items below threshold</p>
                                        </div>
                                        <button className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                                            Review
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'cash_drawer' && (
                    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900">Cash Drawer Settings</h2>
                                <p className="text-base text-gray-500 mt-1">Configure cash drawer hardware and behavior.</p>
                            </div>
                            <button 
                                onClick={() => {
                                    onNotification('Settings Saved', 'Cash drawer configuration updated successfully.', 'success');
                                }}
                                className="bg-brand-600 text-white px-6 py-3 rounded-lg hover:bg-brand-700 font-bold text-base flex items-center gap-2 shadow-sm"
                            >
                                <Save className="w-5 h-5" /> Save Changes
                            </button>
                        </div>

                        {/* Connection Settings */}
                        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                            <div className="p-6 border-b bg-gray-50">
                                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                    <Usb className="w-5 h-5 text-blue-600" />
                                    Hardware Connection
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">Configure how the cash drawer connects to the POS system</p>
                            </div>
                            <div className="p-6 space-y-6">
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-3">Connection Type</label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {['serial', 'usb', 'network'].map((type) => (
                                            <button
                                                key={type}
                                                onClick={() => setCashDrawerSettings(prev => ({ ...prev, connectionType: type as any }))}
                                                className={`p-4 rounded-lg border-2 transition-all ${
                                                    cashDrawerSettings.connectionType === type
                                                        ? 'border-brand-500 bg-brand-50'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {cashDrawerSettings.connectionType === type && (
                                                        <CheckCircle2 className="w-5 h-5 text-brand-600" />
                                                    )}
                                                    <span className="font-bold capitalize">{type} Port</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {cashDrawerSettings.connectionType === 'serial' && (
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">Serial Port</label>
                                        <select 
                                            value={cashDrawerSettings.printerPort}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, printerPort: e.target.value }))}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        >
                                            <option value="COM1">COM1</option>
                                            <option value="COM2">COM2</option>
                                            <option value="COM3">COM3 (Recommended)</option>
                                            <option value="COM4">COM4</option>
                                            <option value="COM5">COM5</option>
                                        </select>
                                    </div>
                                )}

                                {cashDrawerSettings.connectionType === 'network' && (
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">Network Address (IP:Port)</label>
                                        <input 
                                            type="text"
                                            value={cashDrawerSettings.networkAddress}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, networkAddress: e.target.value }))}
                                            placeholder="192.168.1.100:9100"
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Kick Code (ESC/POS Command)</label>
                                    <input 
                                        type="text"
                                        value={cashDrawerSettings.kickCode}
                                        onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, kickCode: e.target.value }))}
                                        className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none font-mono"
                                        placeholder="27,112,0,50,250"
                                    />
                                    <p className="text-sm text-gray-500 mt-2">Default ESC/POS kick pulse command. Consult your drawer manual for specific codes.</p>
                                </div>

                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => onNotification('Test Pulse Sent', 'Cash drawer should open now', 'info')}
                                        className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-bold flex items-center justify-center gap-2"
                                    >
                                        <Zap className="w-5 h-5" /> Test Connection
                                    </button>
                                    <button 
                                        onClick={() => onNotification('Drawer Opened', 'Manual open command sent', 'success')}
                                        className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-bold flex items-center justify-center gap-2"
                                    >
                                        <Wallet className="w-5 h-5" /> Open Drawer Now
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Behavior Settings */}
                        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                            <div className="p-6 border-b bg-gray-50">
                                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                    <SettingsIcon className="w-5 h-5 text-purple-600" />
                                    Drawer Behavior
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">Configure when the drawer should automatically open</p>
                            </div>
                            <div className="p-6 space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-1">
                                        <label className="font-bold text-gray-900 flex items-center gap-2">
                                            <Receipt className="w-5 h-5 text-green-600" />
                                            Open on Sale Completion
                                        </label>
                                        <p className="text-sm text-gray-500 mt-1">Automatically open drawer when a sale is completed</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={cashDrawerSettings.openOnSale}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, openOnSale: e.target.checked }))}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-1">
                                        <label className="font-bold text-gray-900 flex items-center gap-2">
                                            <RefreshCw className="w-5 h-5 text-orange-600" />
                                            Open on Refund
                                        </label>
                                        <p className="text-sm text-gray-500 mt-1">Automatically open drawer when processing refunds</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={cashDrawerSettings.openOnRefund}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, openOnRefund: e.target.checked }))}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-1">
                                        <label className="font-bold text-gray-900 flex items-center gap-2">
                                            <Bell className="w-5 h-5 text-blue-600" />
                                            Enable Sound Alert
                                        </label>
                                        <p className="text-sm text-gray-500 mt-1">Play a sound when drawer opens</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={cashDrawerSettings.enableSound}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, enableSound: e.target.checked }))}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                                    </label>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex-1">
                                        <label className="font-bold text-gray-900 flex items-center gap-2">
                                            <Lock className="w-5 h-5 text-red-600" />
                                            Require Manager Override
                                        </label>
                                        <p className="text-sm text-gray-500 mt-1">Require manager approval for manual drawer opens</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={cashDrawerSettings.requireManagerOverride}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, requireManagerOverride: e.target.checked }))}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Security & Alerts */}
                        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                            <div className="p-6 border-b bg-gray-50">
                                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5 text-red-600" />
                                    Security & Alerts
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">Configure cash management alerts and thresholds</p>
                            </div>
                            <div className="p-6 space-y-6">
                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Cash Warning Threshold</label>
                                    <div className="flex items-center gap-3">
                                        <span className="text-gray-700 font-bold text-lg">₱</span>
                                        <input 
                                            type="number"
                                            value={cashDrawerSettings.warningThreshold}
                                            onChange={(e) => setCashDrawerSettings(prev => ({ ...prev, warningThreshold: parseInt(e.target.value) }))}
                                            className="flex-1 border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                            placeholder="5000"
                                        />
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2">Alert when cash in drawer exceeds this amount (₱)</p>
                                </div>

                                <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                                        <div>
                                            <p className="font-bold text-yellow-900 mb-1">Security Recommendation</p>
                                            <p className="text-sm text-yellow-800">
                                                Perform cash drops when drawer exceeds ₱{cashDrawerSettings.warningThreshold.toLocaleString()} to minimize theft risk.
                                                Current drawer limit will trigger notifications to managers.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            <span className="font-bold text-green-900">Connected</span>
                                        </div>
                                        <p className="text-sm text-green-700">Cash drawer is properly configured and ready</p>
                                    </div>
                                    
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Clock className="w-5 h-5 text-blue-600" />
                                            <span className="font-bold text-blue-900">Last Tested</span>
                                        </div>
                                        <p className="text-sm text-blue-700">Today at 2:45 PM</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add Store Modal */}
                {showAddStoreModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-up max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b sticky top-0 bg-white z-10">
                                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                                    <Building2 className="w-7 h-7 text-brand-600"/>
                                    Add New Store Location
                                </h3>
                                <p className="text-gray-500 mt-1">Expand your business to a new location</p>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="block text-base font-medium text-gray-700 mb-2">Store Name *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., East Side Branch"
                                            value={newStore.name}
                                            onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-base font-medium text-gray-700 mb-2">Location Address *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., 789 Park Avenue, Eastside"
                                            value={newStore.location}
                                            onChange={(e) => setNewStore({...newStore, location: e.target.value})}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-base font-medium text-gray-700 mb-2">Store Manager</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., Sarah Williams"
                                            value={newStore.manager}
                                            onChange={(e) => setNewStore({...newStore, manager: e.target.value})}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">Phone Number</label>
                                        <input
                                            type="tel"
                                            placeholder="(555) 123-4567"
                                            value={newStore.phone}
                                            onChange={(e) => setNewStore({...newStore, phone: e.target.value})}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            placeholder="store@bigstop.com"
                                            value={newStore.email}
                                            onChange={(e) => setNewStore({...newStore, email: e.target.value})}
                                            className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm text-blue-800 font-medium mb-2">📋 What happens next?</p>
                                    <ul className="text-sm text-blue-700 space-y-1">
                                        <li>• Inventory will be synced across all stores</li>
                                        <li>• Assign employees to this store in Staff Management</li>
                                        <li>• Configure store-specific pricing if needed</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="p-6 border-t bg-gray-50 flex gap-4 sticky bottom-0">
                                <button 
                                    onClick={() => {
                                        setShowAddStoreModal(false);
                                        setNewStore({ name: '', location: '', manager: '', phone: '', email: '' });
                                    }}
                                    className="flex-1 py-3 text-gray-600 hover:bg-white border rounded-lg text-base font-medium bg-white"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => {
                                        if (newStore.name && newStore.location) {
                                            const newStoreData = {
                                                id: (stores.length + 1).toString(),
                                                name: newStore.name,
                                                location: newStore.location,
                                                manager: newStore.manager || 'Unassigned',
                                                phone: newStore.phone || 'N/A',
                                                email: newStore.email || 'N/A',
                                                isActive: true,
                                                revenue: 0,
                                                orders: 0,
                                                employees: 0,
                                                customers: 0
                                            };
                                            setStores([...stores, newStoreData]);
                                            setShowAddStoreModal(false);
                                            setNewStore({ name: '', location: '', manager: '', phone: '', email: '' });
                                            onNotification('Store Added', `${newStore.name} has been added successfully!`, 'success');
                                        }
                                    }}
                                    disabled={!newStore.name || !newStore.location}
                                    className="flex-1 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-base font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Add Store
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Store Details Modal */}
                {showStoreDetailsModal && selectedStore && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl animate-scale-up max-h-[90vh] overflow-y-auto">
                            <div className="p-6 border-b bg-gradient-to-r from-brand-50 to-blue-50">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">
                                            {selectedStore.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold text-gray-900">{selectedStore.name}</h3>
                                            <p className="text-gray-600 flex items-center gap-1 mt-1">
                                                <MapPin className="w-4 h-4"/>
                                                {selectedStore.location}
                                            </p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => setShowStoreDetailsModal(false)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="w-6 h-6"/>
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                                        <p className="text-sm text-green-600 mb-1">Revenue</p>
                                        <p className="text-2xl font-bold text-green-700">₱{selectedStore.revenue.toLocaleString()}</p>
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                                        <p className="text-sm text-blue-600 mb-1">Orders</p>
                                        <p className="text-2xl font-bold text-blue-700">{selectedStore.orders.toLocaleString()}</p>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                        <p className="text-sm text-purple-600 mb-1">Staff</p>
                                        <p className="text-2xl font-bold text-purple-700">{selectedStore.employees}</p>
                                    </div>
                                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                        <p className="text-sm text-orange-600 mb-1">Customers</p>
                                        <p className="text-2xl font-bold text-orange-700">{selectedStore.customers.toLocaleString()}</p>
                                    </div>
                                </div>

                                {/* Store Information */}
                                <div className="bg-white border rounded-xl p-5">
                                    <h4 className="font-bold text-lg text-gray-900 mb-4">Store Information</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm text-gray-500">Manager</label>
                                            <p className="font-medium text-gray-900">{selectedStore.manager}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500">Phone</label>
                                            <p className="font-medium text-gray-900">{selectedStore.phone}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500">Email</label>
                                            <p className="font-medium text-gray-900">{selectedStore.email}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500">Status</label>
                                            <p className="font-medium">
                                                <span className={`inline-flex items-center gap-1 ${selectedStore.isActive ? 'text-green-600' : 'text-gray-600'}`}>
                                                    <div className={`w-2 h-2 rounded-full ${selectedStore.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                                                    {selectedStore.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    <button className="flex items-center justify-center gap-2 bg-brand-50 hover:bg-brand-100 text-brand-700 p-3 rounded-lg font-medium transition">
                                        <Package className="w-5 h-5"/>
                                        View Inventory
                                    </button>
                                    <button className="flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 p-3 rounded-lg font-medium transition">
                                        <Users className="w-5 h-5"/>
                                        Manage Staff
                                    </button>
                                    <button className="flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 p-3 rounded-lg font-medium transition">
                                        <BarChart3 className="w-5 h-5"/>
                                        Analytics
                                    </button>
                                    <button className="flex items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 p-3 rounded-lg font-medium transition">
                                        <ArrowRightLeft className="w-5 h-5"/>
                                        Transfer Items
                                    </button>
                                    <button className="flex items-center justify-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 p-3 rounded-lg font-medium transition">
                                        <Download className="w-5 h-5"/>
                                        Export Data
                                    </button>
                                    <button className="flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 p-3 rounded-lg font-medium transition">
                                        <Edit className="w-5 h-5"/>
                                        Edit Details
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 border-t bg-gray-50 flex justify-end">
                                <button 
                                    onClick={() => setShowStoreDetailsModal(false)}
                                    className="px-6 py-2.5 bg-white border rounded-lg text-base font-medium hover:bg-gray-50"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Transfer Items Modal */}
                {showTransferModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-up">
                            <div className="p-6 border-b">
                                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                                    <ArrowRightLeft className="w-7 h-7 text-brand-600"/>
                                    Transfer Items Between Stores
                                </h3>
                                <p className="text-gray-500 mt-1">Move inventory from one location to another</p>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">From Store</label>
                                        <select className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                            <option>Select source store...</option>
                                            {stores.filter(s => s.isActive).map(store => (
                                                <option key={store.id} value={store.id}>{store.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-base font-medium text-gray-700 mb-2">To Store</label>
                                        <select className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                            <option>Select destination store...</option>
                                            {stores.filter(s => s.isActive).map(store => (
                                                <option key={store.id} value={store.id}>{store.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Select Items</label>
                                    <div className="border rounded-lg p-4 bg-gray-50 max-h-64 overflow-y-auto">
                                        <p className="text-sm text-gray-500 mb-3">Select items to transfer:</p>
                                        <div className="space-y-2">
                                            {['Coffee Beans (250 available)', 'Sugar (180 available)', 'Paper Cups (500 available)', 'Milk Cartons (95 available)'].map((item, idx) => (
                                                <div key={idx} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                                                    <div className="flex items-center gap-3">
                                                        <input type="checkbox" className="w-4 h-4 text-brand-600 rounded"/>
                                                        <span className="font-medium text-gray-900">{item}</span>
                                                    </div>
                                                    <input 
                                                        type="number" 
                                                        placeholder="Qty"
                                                        className="w-20 border rounded-lg p-2 text-sm"
                                                        min="1"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-base font-medium text-gray-700 mb-2">Transfer Notes</label>
                                    <textarea 
                                        className="w-full border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none resize-none"
                                        rows={3}
                                        placeholder="Add any notes or instructions for this transfer..."
                                    />
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <p className="text-sm text-yellow-800">
                                        <strong>Note:</strong> Transfer requests require approval from the receiving store manager before inventory is updated.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 border-t bg-gray-50 flex gap-4">
                                <button 
                                    onClick={() => setShowTransferModal(false)}
                                    className="flex-1 py-3 text-gray-600 hover:bg-white border rounded-lg text-base font-medium bg-white"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowTransferModal(false);
                                        onNotification('Transfer Request Created', 'Transfer request submitted for approval', 'success');
                                    }}
                                    className="flex-1 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-base font-bold shadow-sm"
                                >
                                    Create Transfer Request
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;