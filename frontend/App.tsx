import React, { useState, useEffect } from 'react';
import { AppView, Product, Employee, CartItem, Transaction, OnlineOrder, OrderStatus, AppNotification, CompanySettings, CFDSettings } from '../shared/types';
import { MOCK_SALES_DATA } from '../shared/constants';
import * as db from '../backend/db'; 
import Dashboard from './components/Dashboard';
import PosTerminal from './components/PosTerminal';
import Inventory from './components/Inventory';
import Staff from './components/Staff';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import NotificationDrawer from './components/NotificationDrawer';
import LoginPage from './components/LoginPage';
import StartShiftModal from './components/StartShiftModal';
import EndShiftModal from './components/EndShiftModal';
import LoadingScreen from './components/LoadingScreen';
import { LayoutDashboard, ShoppingCart, Package, Users, Globe, Menu, X, Bell, LogOut, Settings as SettingsIcon, Home, ChevronDown, FileText, ShoppingBag, TrendingUp, Building2, Clipboard, Truck, ArrowLeftRight, ClipboardList, Factory, BarChart3, Clock, UserCheck, Shield, CalendarClock, Star, Receipt, FileDown } from 'lucide-react';

const App: React.FC = () => {
  // App Loading State
  const [isLoading, setIsLoading] = useState(true);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  
  // Shift State
  const [isShiftOpen, setIsShiftOpen] = useState(false);
  const [showEndShiftModal, setShowEndShiftModal] = useState(false);

  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  // Accordion State for navigation
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  
  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [onlineOrders, setOnlineOrders] = useState<OnlineOrder[]>([]);
  const [salesData, setSalesData] = useState(MOCK_SALES_DATA); 
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Notification State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Settings State
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
      name: 'BIGSTOP POS',
      address: '123 Main St, Cityville',
      phone: '(555) 123-4567',
      email: 'contact@bigstop.com',
      taxRate: 12,
      currency: '₱',
      // BIR Defaults
      tradeName: 'BIGSTOP ENTERPRISES',
      tin: '',
      vatType: 'VAT REG',
      serialNumber: '',
      minNumber: '',
      providerName: 'BIGSTOP SYSTEMS INC.',
      providerAddress: 'Makati City, Philippines',
      providerTin: '000-000-000-00000',
      accreditationNo: '',
      accreditationDateIssued: '',
      accreditationValidUntil: '',
      ptuNumber: '',
      ptuDateIssued: '',
      ptuValidUntil: ''
  });

  const [cfdSettings, setCfdSettings] = useState<CFDSettings>({
      enabled: true,
      idleMedia: [
          { id: '1', type: 'image', url: 'https://picsum.photos/800/600?random=101', duration: 10, title: 'Summer Special Promo' },
          { id: '2', type: 'image', url: 'https://picsum.photos/800/600?random=102', duration: 10, title: 'Burger Deal' }
      ],
      welcomeMessage: 'Welcome to BigStop!',
      layout: 'split'
  });

  // --- Real-time Data Subscription ---
  useEffect(() => {
    // Simulate initial loading time for smooth UX
    const timer = setTimeout(() => {
        setIsLoading(false);
    }, 2500);

    // Subscribe to collections
    const unsubscribeProducts = db.subscribeProducts((data) => {
        setProducts(data);
    });

    const unsubscribeEmployees = db.subscribeEmployees((data) => {
        setEmployees(data);
    });

    const unsubscribeOrders = db.subscribeOrders((data) => {
        setOnlineOrders(data);
    });

    // Cleanup listeners on unmount
    return () => {
        clearTimeout(timer);
        unsubscribeProducts();
        unsubscribeEmployees();
        unsubscribeOrders();
    };
  }, []);

  // Helper to add notifications
  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const newNotification: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Permission Logic
  const getAuthorizedViews = (role: string): AppView[] => {
    switch(role) {
        case 'Super Admin':
        case 'Manager': 
            return [
                AppView.DASHBOARD, AppView.POS, 
                AppView.INVENTORY, AppView.INVENTORY_PURCHASE_ORDERS, AppView.INVENTORY_TRANSFERS, 
                AppView.INVENTORY_ADJUSTMENTS, AppView.INVENTORY_PRODUCTION, AppView.INVENTORY_REPORTS,
                AppView.STAFF_TIME_CLOCK, AppView.STAFF_EMPLOYEES, AppView.STAFF_PERFORMANCE, 
                AppView.STAFF_ACCESS_RIGHTS, AppView.STAFF_SHIFTS,
                AppView.ANALYTICS_SALES_TREND, AppView.ANALYTICS_POPULAR_ITEMS, AppView.ANALYTICS_SHIFT_REPORTS,
                AppView.ANALYTICS_TRANSACTIONS, AppView.ANALYTICS_TAX_REPORTS,
                AppView.SETTINGS
            ];
        case 'Cashier':
            return [AppView.POS];
        case 'Stock':
            return [
                AppView.DASHBOARD, 
                AppView.INVENTORY, AppView.INVENTORY_PURCHASE_ORDERS, AppView.INVENTORY_TRANSFERS, 
                AppView.INVENTORY_ADJUSTMENTS, AppView.INVENTORY_PRODUCTION, AppView.INVENTORY_REPORTS,
                AppView.STAFF_TIME_CLOCK, AppView.STAFF_EMPLOYEES, AppView.STAFF_SHIFTS
            ];
        default:
            return [AppView.DASHBOARD, AppView.POS];
    }
  };

  // Auth Handlers
  const handleLogin = (employee: Employee) => {
      setCurrentUser(employee);
      setIsAuthenticated(true);
      addNotification('Welcome Back', `Logged in as ${employee.name}`, 'info');
      
      const authorized = getAuthorizedViews(employee.role);
      if (!authorized.includes(currentView)) {
          setCurrentView(authorized[0]);
      } else {
          setCurrentView(AppView.POS);
      }
  };

  const handleStartShift = (amount: number) => {
      if (currentUser) {
          db.startShift(currentUser.id, amount);
          setIsShiftOpen(true);
          addNotification('Shift Started', `Register opened with starting cash: ₱${amount.toFixed(2)}`, 'success');
      }
  };

  const performLogout = () => {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setIsShiftOpen(false); 
      setCurrentView(AppView.POS);
      setMobileMenuOpen(false);
      setShowEndShiftModal(false);
  };

  const handleLogoutClick = () => {
      if (isShiftOpen) {
          setShowEndShiftModal(true);
      } else {
          performLogout();
      }
  };

  const handleEndShift = (amount: number) => {
      if (currentUser) {
          db.endShift(currentUser.id, amount);
          addNotification('Shift Ended', `Register closed with ending cash: ₱${amount.toFixed(2)}`, 'info');
          performLogout();
      }
  };

  // Handlers
  const handleProcessTransaction = (items: CartItem[], total: number, method: 'Cash' | 'Card' | 'GCash' | 'PayMaya' | 'InstaPay' | 'Mobile') => {
    const updates = items.map(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return null;
        const newStock = product.stock - item.quantity;
        return { ...product, stock: newStock };
    }).filter(Boolean) as Product[];

    updates.forEach(p => {
        db.updateProduct(p);
        if (p.stock < 20) {
             addNotification('Low Stock Alert', `Stock for ${p.name} has dropped below 20 units.`, 'warning');
        }
    });

    const transaction = {
        date: new Date().toISOString(),
        items,
        total,
        method,
        cashierId: currentUser?.id
    };
    db.addTransaction(transaction, items);
    
    const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });
    setSalesData(prev => prev.map(d => {
        if (d.date === today) {
            return { ...d, revenue: d.revenue + total, orders: d.orders + 1 };
        }
        return d;
    }));
    
    // Add specific notification based on payment method
    const paymentMethodLabel = method === 'GCash' ? 'GCash' 
        : method === 'PayMaya' ? 'PayMaya' 
        : method === 'InstaPay' ? 'InstaPay' 
        : method;
    
    addNotification('Sale Completed', `Transaction of ₱${total.toFixed(2)} processed via ${paymentMethodLabel}.`, 'success');
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    db.updateProduct(updatedProduct);
  };

  const handleAddProduct = (newProduct: Product) => {
    db.addProduct(newProduct);
    addNotification('Product Added', `${newProduct.name} added to inventory.`, 'info');
  };

  const handleUpdateEmployees = (newEmployeeData: React.SetStateAction<Employee[]>) => {
      if (typeof newEmployeeData === 'function') {
         const result = newEmployeeData(employees);
         result.forEach(emp => {
             const old = employees.find(e => e.id === emp.id);
             if (old && (old.status !== emp.status || old.role !== emp.role)) {
                 db.updateEmployee(emp);
             } else if (!old) {
                 db.addEmployee(emp);
             }
         });
      }
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
      db.updateOrderStatus(orderId, status);
      if (status === 'Ready') {
          addNotification('Order Ready', `Order is marked as ready for pickup.`, 'success');
      }
  };

  const handleUpdateCompanySettings = (settings: CompanySettings) => {
      setCompanySettings(settings);
  };

  const handleUpdateCFDSettings = (settings: CFDSettings) => {
      setCfdSettings(settings);
  };

  // Render Logic
  if (isLoading) {
      return <LoadingScreen />;
  }

  if (!isAuthenticated || !currentUser) {
      return <LoginPage employees={employees} onLogin={handleLogin} />;
  }

  if (!isShiftOpen) {
      return (
          <StartShiftModal 
              currentUser={currentUser} 
              onConfirm={handleStartShift} 
              onLogout={performLogout} 
          />
      );
  }

  const authorizedViews = getAuthorizedViews(currentUser.role);

  const toggleAccordion = (menuKey: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuKey) 
        ? prev.filter(k => k !== menuKey)
        : [...prev, menuKey]
    );
  };

  const NavItem = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => {
    if (!authorizedViews.includes(view)) return null;
    const isActive = currentView === view;
    
    return (
        <button
        type="button"
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setCurrentView(view);
            setMobileMenuOpen(false);
        }}
        className={`group flex items-center gap-3 w-full p-3 rounded-xl transition-all duration-300 ease-out transform hover:scale-[1.02] active:scale-[0.98] ${
            isActive
            ? 'bg-gradient-to-r from-brand-50 to-red-50 text-brand-600 font-bold shadow-md border-l-4 border-brand-600' 
            : 'text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:text-gray-900 hover:shadow-sm'
        }`}
        >
        <Icon className={`w-5 h-5 transition-all duration-300 ${
            isActive ? 'text-brand-600 scale-110' : 'text-gray-400 group-hover:text-brand-500 group-hover:scale-105'
        }`} />
        <span className="text-base font-medium">{label}</span>
        {view === AppView.POS && onlineOrders.filter(o => o.status === 'Pending').length > 0 && (
            <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse shadow-lg">
                {onlineOrders.filter(o => o.status === 'Pending').length}
            </span>
        )}
        </button>
    );
  };

  const AccordionNavItem = ({ 
    menuKey, 
    icon: Icon, 
    label, 
    subItems 
  }: { 
    menuKey: string, 
    icon: any, 
    label: string, 
    subItems: { view: AppView, label: string, icon: any }[] 
  }) => {
    const hasActiveChild = subItems.some(item => item.view === currentView);
    const filteredSubItems = subItems.filter(item => authorizedViews.includes(item.view));
    
    // Manual control - user can collapse even if child is active
    const isExpanded = expandedMenus.includes(menuKey);
    
    if (filteredSubItems.length === 0) return null;
    
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleAccordion(menuKey);
          }}
          className={`group flex items-center justify-between w-full p-3 rounded-xl transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.98] ${
            hasActiveChild
              ? 'bg-gradient-to-r from-brand-50 to-red-50 text-brand-600 font-bold shadow-md'
              : 'text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:text-gray-900 hover:shadow-sm'
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon className={`w-5 h-5 transition-all duration-300 ${
              hasActiveChild ? 'text-brand-600 scale-110' : 'text-gray-400 group-hover:text-brand-500 group-hover:scale-105'
            }`} />
            <span className="text-base font-medium">{label}</span>
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${
            isExpanded ? 'rotate-180' : ''
          }`} />
        </button>
        
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isExpanded ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'
        }`}>
          <div className="ml-4 pl-4 border-l-2 border-gray-200 space-y-1">
            {filteredSubItems.map(item => {
              const isActive = currentView === item.view;
              const SubIcon = item.icon;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrentView(item.view);
                    setMobileMenuOpen(false);
                  }}
                  className={`group flex items-center gap-3 w-full p-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-100 text-brand-700 font-semibold'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <SubIcon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-gray-400'}`} />
                  <span className="text-sm">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-white font-sans overflow-hidden">
      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-72 bg-gradient-to-b from-white to-gray-50/30 border-r h-full shadow-xl z-10 backdrop-blur-sm">
        <div className="p-6 border-b flex justify-center items-center min-h-[90px] bg-white/80 backdrop-blur-md">
          {companySettings.logoUrl ? (
              <img src={companySettings.logoUrl} alt={companySettings.name} className="h-14 w-auto max-w-[200px] object-contain animate-fade-in" />
          ) : (
              <div className="animate-fade-in">
                <h1 className="text-3xl font-black text-brand-900 tracking-tight uppercase">
                    {companySettings.name.split(' ')[0]} <span className="text-brand-500">{companySettings.name.split(' ')[1] || 'POS'}</span>
                </h1>
                <p className="text-sm text-gray-500 mt-1 font-medium">Seamless Sales & Automation</p>
              </div>
          )}
        </div>
        
        <div className="px-6 py-4">
             <button 
                onClick={() => setShowNotifications(true)}
                className="group w-full flex items-center justify-between bg-gradient-to-r from-white to-gray-50 border border-gray-200 p-3 rounded-xl shadow-sm hover:shadow-md hover:border-brand-200 transition-all duration-300 text-gray-600 hover:scale-[1.02] active:scale-[0.98]"
             >
                 <div className="flex items-center gap-3">
                     <Bell className="w-5 h-5 group-hover:text-brand-600 transition-colors group-hover:animate-wiggle"/>
                     <span className="font-bold text-base group-hover:text-brand-600 transition-colors">Notifications</span>
                 </div>
                 {notifications.filter(n => !n.read).length > 0 && (
                     <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse shadow-lg">
                         {notifications.filter(n => !n.read).length}
                     </span>
                 )}
             </button>
        </div>

        <div className="flex-1 px-4 space-y-2 overflow-y-auto">
          <NavItem view={AppView.DASHBOARD} icon={Home} label="Dashboard" />
          <NavItem view={AppView.POS} icon={ShoppingCart} label="Point of Sale" />
          
          <AccordionNavItem 
            menuKey="inventory"
            icon={Package}
            label="Inventory"
            subItems={[
              { view: AppView.INVENTORY, label: 'Items & Stock', icon: Package },
              { view: AppView.INVENTORY_PURCHASE_ORDERS, label: 'Purchase Orders', icon: Truck },
              { view: AppView.INVENTORY_TRANSFERS, label: 'Transfer Orders', icon: ArrowLeftRight },
              { view: AppView.INVENTORY_ADJUSTMENTS, label: 'Stock Adjustments', icon: ClipboardList },
              { view: AppView.INVENTORY_PRODUCTION, label: 'Production', icon: Factory },
              { view: AppView.INVENTORY_REPORTS, label: 'Reports & History', icon: BarChart3 },
            ]}
          />
          
          <AccordionNavItem 
            menuKey="staff"
            icon={Users}
            label="Staff & HR"
            subItems={[
              { view: AppView.STAFF_TIME_CLOCK, label: 'Time Clock', icon: Clock },
              { view: AppView.STAFF_EMPLOYEES, label: 'Employees', icon: UserCheck },
              { view: AppView.STAFF_PERFORMANCE, label: 'Performance', icon: TrendingUp },
              { view: AppView.STAFF_ACCESS_RIGHTS, label: 'Access Rights', icon: Shield },
              { view: AppView.STAFF_SHIFTS, label: 'Shift Reports', icon: CalendarClock },
            ]}
          />
          
          <AccordionNavItem 
            menuKey="analytics"
            icon={LayoutDashboard}
            label="Reports & AI"
            subItems={[
              { view: AppView.ANALYTICS_SALES_TREND, label: 'Sales Trends', icon: TrendingUp },
              { view: AppView.ANALYTICS_POPULAR_ITEMS, label: 'Popular Items', icon: Star },
              { view: AppView.ANALYTICS_SHIFT_REPORTS, label: 'Shift Reports', icon: Clock },
              { view: AppView.ANALYTICS_TRANSACTIONS, label: 'Transaction Log', icon: Receipt },
              { view: AppView.ANALYTICS_TAX_REPORTS, label: 'Tax Reports', icon: FileText },
            ]}
          />
          
          <NavItem view={AppView.SETTINGS} icon={SettingsIcon} label="Settings" />
        </div>
        
        <div className="p-4 border-t bg-white">
            <div className="relative flex flex-col items-center rounded-2xl bg-white overflow-hidden shadow-sm border border-gray-100">
                {/* Card Header with SVG Pattern */}
                <div className="h-20 w-full">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="rounded-t-2xl">
                        <rect height="100%" width="100%" fill="#ffffff"></rect>
                        <defs>
                            <linearGradient gradientTransform="rotate(222,648,379)" y2="100%" y1="0" x2="0" x1="0" gradientUnits="userSpaceOnUse" id="cardGradient">
                                <stop stopColor="#ffffff" offset="0"></stop>
                                <stop stopColor="#FC726E" offset="1"></stop>
                            </linearGradient>
                            <pattern viewBox="0 0 1080 900" y="0" x="0" height="250" width="300" id="cardPattern" patternUnits="userSpaceOnUse">
                                <g fillOpacity="0.5">
                                    <polygon points="90 150 0 300 180 300" fill="#444"></polygon>
                                    <polygon points="90 150 180 0 0 0"></polygon>
                                    <polygon points="270 150 360 0 180 0" fill="#AAA"></polygon>
                                    <polygon points="450 150 360 300 540 300" fill="#DDD"></polygon>
                                    <polygon points="450 150 540 0 360 0" fill="#999"></polygon>
                                    <polygon points="630 150 540 300 720 300"></polygon>
                                    <polygon points="630 150 720 0 540 0" fill="#DDD"></polygon>
                                    <polygon points="810 150 720 300 900 300" fill="#444"></polygon>
                                    <polygon points="810 150 900 0 720 0" fill="#FFF"></polygon>
                                    <polygon points="990 150 900 300 1080 300" fill="#DDD"></polygon>
                                    <polygon points="990 150 1080 0 900 0" fill="#444"></polygon>
                                </g>
                            </pattern>
                        </defs>
                        <rect height="100%" width="100%" fill="url(#cardGradient)" y="0" x="0"></rect>
                        <rect height="100%" width="100%" fill="url(#cardPattern)" y="0" x="0"></rect>
                    </svg>
                </div>
                
                {/* Avatar */}
                <div className="absolute top-10 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                    <div className="relative">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" className="w-14 h-14">
                            <circle r="60" fill="#ff8475" cy="64" cx="64"></circle>
                            <circle r="48" opacity=".4" fill="#f85565" cy="64" cx="64"></circle>
                            <path fill="#7f3838" d="m64 14a32 32 0 0 1 32 32v41a6 6 0 0 1 -6 6h-52a6 6 0 0 1 -6-6v-41a32 32 0 0 1 32-32z"></path>
                            <path opacity=".4" fill="#393c54" d="m62.73 22h2.54a23.73 23.73 0 0 1 23.73 23.73v42.82a4.45 4.45 0 0 1 -4.45 4.45h-41.1a4.45 4.45 0 0 1 -4.45-4.45v-42.82a23.73 23.73 0 0 1 23.73-23.73z"></path>
                            <circle r="7" fill="#fbc0aa" cy="65" cx="89"></circle>
                            <path fill="#4bc190" d="m64 124a59.67 59.67 0 0 0 34.69-11.06l-3.32-9.3a10 10 0 0 0 -9.37-6.64h-43.95a10 10 0 0 0 -9.42 6.64l-3.32 9.3a59.67 59.67 0 0 0 34.69 11.06z"></path>
                            <path opacity=".3" fill="#356cb6" d="m45 110 5.55 2.92-2.55 8.92a60.14 60.14 0 0 0 9 1.74v-27.08l-12.38 10.25a2 2 0 0 0 .38 3.25z"></path>
                            <path opacity=".3" fill="#356cb6" d="m71 96.5v27.09a60.14 60.14 0 0 0 9-1.74l-2.54-8.93 5.54-2.92a2 2 0 0 0 .41-3.25z"></path>
                            <path fill="#fff" d="m57 123.68a58.54 58.54 0 0 0 14 0v-25.68h-14z"></path>
                            <path strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" stroke="#fbc0aa" fill="none" d="m64 88.75v9.75"></path>
                            <circle r="7" fill="#fbc0aa" cy="65" cx="39"></circle>
                            <path fill="#ffd8c9" d="m64 91a25 25 0 0 1 -25-25v-16.48a25 25 0 1 1 50 0v16.48a25 25 0 0 1 -25 25z"></path>
                            <path fill="#bc5b57" d="m91.49 51.12v-4.72c0-14.95-11.71-27.61-26.66-28a27.51 27.51 0 0 0 -28.32 27.42v5.33a2 2 0 0 0 2 2h6.81a8 8 0 0 0 6.5-3.33l4.94-6.88a18.45 18.45 0 0 1 1.37 1.63 22.84 22.84 0 0 0 17.87 8.58h13.45a2 2 0 0 0 2.04-2.03z"></path>
                            <circle r="3" fill="#515570" cy="62.28" cx="76"></circle>
                            <circle r="3" fill="#515570" cy="62.28" cx="52"></circle>
                            <ellipse ry="2.98" rx="4.58" opacity=".1" fill="#f85565" cy="69.67" cx="50.42"></ellipse>
                            <ellipse ry="2.98" rx="4.58" opacity=".1" fill="#f85565" cy="69.67" cx="77.58"></ellipse>
                            <g strokeLinejoin="round" strokeLinecap="round" fill="none">
                                <path strokeWidth="4" stroke="#fbc0aa" d="m64 67v4"></path>
                            </g>
                            <path opacity=".4" fill="#f85565" d="m64 84c5 0 7-3 7-3h-14s2 3 7 3z"></path>
                            <path fill="#f85565" d="m65.07 78.93-.55.55a.73.73 0 0 1 -1 0l-.55-.55c-1.14-1.14-2.93-.93-4.27.47l-1.7 1.6h14l-1.66-1.6c-1.34-1.4-3.13-1.61-4.27-.47z"></path>
                        </svg>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                </div>
                
                {/* User Info */}
                <div className="mt-12 mb-2 text-center px-4">
                    <p className="text-base font-semibold text-gray-900">{currentUser.name}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-100 rounded">
                        {currentUser.role}
                    </span>
                </div>
            </div>
            
            <button 
                onClick={handleLogoutClick}
                className="w-full mt-3 flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 py-3 rounded-lg transition-colors"
            >
                <LogOut className="w-4 h-4" /> Sign Out
            </button>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b p-4 flex justify-between items-center z-20 shadow-sm">
         <div className="flex items-center gap-2">
            {companySettings.logoUrl ? (
                <img src={companySettings.logoUrl} alt={companySettings.name} className="h-10 w-auto max-w-[140px] object-contain" />
            ) : (
                <h1 className="text-2xl font-black text-brand-900 uppercase">
                    {companySettings.name.split(' ')[0]} <span className="text-brand-500">{companySettings.name.split(' ')[1] || 'POS'}</span>
                </h1>
            )}
         </div>
         <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 bg-white pl-1 pr-3 py-1.5 rounded-full border shadow-sm">
                <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-xs overflow-hidden">
                    {currentUser.imageUrl ? (
                        <img src={currentUser.imageUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                        currentUser.name.charAt(0)
                    )}
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-900 max-w-[80px] truncate leading-none">{currentUser.name}</span>
                    <span className="text-xs text-brand-600 font-bold uppercase tracking-wide leading-none mt-1">{currentUser.role}</span>
                </div>
             </div>
             <button onClick={() => setShowNotifications(true)} className="relative p-1">
                 <Bell className="w-7 h-7 text-gray-600"/>
                 {notifications.filter(n => !n.read).length > 0 && (
                     <span className="absolute -top-1 -right-1 bg-red-500 w-3 h-3 rounded-full border-2 border-white"></span>
                 )}
             </button>
             <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                 {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
             </button>
         </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
          <div className="fixed inset-0 top-16 bg-white/95 backdrop-blur-lg z-20 p-4 space-y-2 md:hidden animate-slide-down flex flex-col shadow-2xl overflow-y-auto">
              <NavItem view={AppView.DASHBOARD} icon={Home} label="Dashboard" />
              <NavItem view={AppView.POS} icon={ShoppingCart} label="Point of Sale" />
              
              <AccordionNavItem 
                menuKey="mobile-inventory"
                icon={Package}
                label="Inventory"
                subItems={[
                  { view: AppView.INVENTORY, label: 'Items & Stock', icon: Package },
                  { view: AppView.INVENTORY_PURCHASE_ORDERS, label: 'Purchase Orders', icon: Truck },
                  { view: AppView.INVENTORY_TRANSFERS, label: 'Transfer Orders', icon: ArrowLeftRight },
                  { view: AppView.INVENTORY_ADJUSTMENTS, label: 'Stock Adjustments', icon: ClipboardList },
                  { view: AppView.INVENTORY_PRODUCTION, label: 'Production', icon: Factory },
                  { view: AppView.INVENTORY_REPORTS, label: 'Reports & History', icon: BarChart3 },
                ]}
              />
              
              <AccordionNavItem 
                menuKey="mobile-staff"
                icon={Users}
                label="Staff & HR"
                subItems={[
                  { view: AppView.STAFF_TIME_CLOCK, label: 'Time Clock', icon: Clock },
                  { view: AppView.STAFF_EMPLOYEES, label: 'Employees', icon: UserCheck },
                  { view: AppView.STAFF_PERFORMANCE, label: 'Performance', icon: TrendingUp },
                  { view: AppView.STAFF_ACCESS_RIGHTS, label: 'Access Rights', icon: Shield },
                  { view: AppView.STAFF_SHIFTS, label: 'Shift Reports', icon: CalendarClock },
                ]}
              />
              
              <AccordionNavItem 
                menuKey="mobile-analytics"
                icon={LayoutDashboard}
                label="Reports & AI"
                subItems={[
                  { view: AppView.ANALYTICS_SALES_TREND, label: 'Sales Trends', icon: TrendingUp },
                  { view: AppView.ANALYTICS_POPULAR_ITEMS, label: 'Popular Items', icon: Star },
                  { view: AppView.ANALYTICS_SHIFT_REPORTS, label: 'Shift Reports', icon: Clock },
                  { view: AppView.ANALYTICS_TRANSACTIONS, label: 'Transaction Log', icon: Receipt },
                  { view: AppView.ANALYTICS_TAX_REPORTS, label: 'Tax Reports', icon: FileText },
                ]}
              />
              
              <NavItem view={AppView.SETTINGS} icon={SettingsIcon} label="Settings" />
              
              <div className="mt-auto pt-4 border-t">
                  <div className="flex items-center gap-3 mb-4 bg-white p-3 rounded-xl border">
                      <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold overflow-hidden">
                          {currentUser.imageUrl ? (
                                <img src={currentUser.imageUrl} alt={currentUser.name} className="w-full h-full object-cover" />
                            ) : (
                                currentUser.name.charAt(0)
                            )}
                      </div>
                      <div>
                          <p className="font-bold text-lg text-gray-900">{currentUser.name}</p>
                          <p className="text-sm text-brand-600 font-bold uppercase tracking-wider">{currentUser.role}</p>
                      </div>
                  </div>
                  <button 
                    onClick={handleLogoutClick}
                    className="w-full flex items-center justify-center gap-2 bg-white text-gray-700 py-4 rounded-lg font-bold hover:bg-red-50 hover:text-red-600 transition text-lg border"
                  >
                      <LogOut className="w-5 h-5"/> Sign Out
                  </button>
              </div>
          </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {currentView === AppView.DASHBOARD && (
            <div className="h-full animate-fade-in-up">
              <Dashboard 
                  products={products}
                  employees={employees}
                  onlineOrders={onlineOrders}
                  salesData={salesData}
                  onNavigate={(view) => setCurrentView(view as AppView)}
              />
            </div>
        )}
        {currentView === AppView.POS && (
            <div className="h-full animate-fade-in-up">
              <PosTerminal 
                  products={products} 
                  onProcessTransaction={handleProcessTransaction}
                  onlineOrders={onlineOrders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
              />
            </div>
        )}
        {currentView === AppView.INVENTORY && authorizedViews.includes(AppView.INVENTORY) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="items"
              />
            </div>
        )}
        {currentView === AppView.INVENTORY_PURCHASE_ORDERS && authorizedViews.includes(AppView.INVENTORY_PURCHASE_ORDERS) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="purchase_orders"
              />
            </div>
        )}
        {currentView === AppView.INVENTORY_TRANSFERS && authorizedViews.includes(AppView.INVENTORY_TRANSFERS) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="transfers"
              />
            </div>
        )}
        {currentView === AppView.INVENTORY_ADJUSTMENTS && authorizedViews.includes(AppView.INVENTORY_ADJUSTMENTS) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="adjustments"
              />
            </div>
        )}
        {currentView === AppView.INVENTORY_PRODUCTION && authorizedViews.includes(AppView.INVENTORY_PRODUCTION) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="production"
              />
            </div>
        )}
        {currentView === AppView.INVENTORY_REPORTS && authorizedViews.includes(AppView.INVENTORY_REPORTS) && (
            <div className="h-full animate-fade-in-up">
              <Inventory 
                  products={products} 
                  onUpdateProduct={handleUpdateProduct} 
                  onAddProduct={handleAddProduct}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="reports"
              />
            </div>
        )}
        {currentView === AppView.STAFF_TIME_CLOCK && authorizedViews.includes(AppView.STAFF_TIME_CLOCK) && (
            <div className="h-full animate-fade-in-up">
              <Staff 
                  employees={employees} 
                  setEmployees={handleUpdateEmployees} 
                  currentUser={currentUser}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="time_clock"
              />
            </div>
        )}
        {currentView === AppView.STAFF_EMPLOYEES && authorizedViews.includes(AppView.STAFF_EMPLOYEES) && (
            <div className="h-full animate-fade-in-up">
              <Staff 
                  employees={employees} 
                  setEmployees={handleUpdateEmployees} 
                  currentUser={currentUser}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="employees"
              />
            </div>
        )}
        {currentView === AppView.STAFF_PERFORMANCE && authorizedViews.includes(AppView.STAFF_PERFORMANCE) && (
            <div className="h-full animate-fade-in-up">
              <Staff 
                  employees={employees} 
                  setEmployees={handleUpdateEmployees} 
                  currentUser={currentUser}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="performance"
              />
            </div>
        )}
        {currentView === AppView.STAFF_ACCESS_RIGHTS && authorizedViews.includes(AppView.STAFF_ACCESS_RIGHTS) && (
            <div className="h-full animate-fade-in-up">
              <Staff 
                  employees={employees} 
                  setEmployees={handleUpdateEmployees} 
                  currentUser={currentUser}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="access_rights"
              />
            </div>
        )}
        {currentView === AppView.STAFF_SHIFTS && authorizedViews.includes(AppView.STAFF_SHIFTS) && (
            <div className="h-full animate-fade-in-up">
              <Staff 
                  employees={employees} 
                  setEmployees={handleUpdateEmployees} 
                  currentUser={currentUser}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
                  initialView="shifts"
              />
            </div>
        )}
        {currentView === AppView.ANALYTICS_SALES_TREND && authorizedViews.includes(AppView.ANALYTICS_SALES_TREND) && (
            <div className="h-full animate-fade-in-up">
              <Analytics salesData={salesData} employees={employees} initialView="sales_trend" />
            </div>
        )}
        {currentView === AppView.ANALYTICS_POPULAR_ITEMS && authorizedViews.includes(AppView.ANALYTICS_POPULAR_ITEMS) && (
            <div className="h-full animate-fade-in-up">
              <Analytics salesData={salesData} employees={employees} initialView="popular_items" />
            </div>
        )}
        {currentView === AppView.ANALYTICS_SHIFT_REPORTS && authorizedViews.includes(AppView.ANALYTICS_SHIFT_REPORTS) && (
            <div className="h-full animate-fade-in-up">
              <Analytics salesData={salesData} employees={employees} initialView="shifts" />
            </div>
        )}
        {currentView === AppView.ANALYTICS_TRANSACTIONS && authorizedViews.includes(AppView.ANALYTICS_TRANSACTIONS) && (
            <div className="h-full animate-fade-in-up">
              <Analytics salesData={salesData} employees={employees} initialView="receipts" />
            </div>
        )}
        {currentView === AppView.ANALYTICS_TAX_REPORTS && authorizedViews.includes(AppView.ANALYTICS_TAX_REPORTS) && (
            <div className="h-full animate-fade-in-up">
              <Analytics salesData={salesData} employees={employees} initialView="taxes" />
            </div>
        )}
        {currentView === AppView.SETTINGS && authorizedViews.includes(AppView.SETTINGS) && (
            <div className="h-full animate-fade-in-up">
              <Settings 
                  companySettings={companySettings}
                  cfdSettings={cfdSettings}
                  onUpdateCompany={handleUpdateCompanySettings}
                  onUpdateCFD={handleUpdateCFDSettings}
                  onNotification={(title, message, type) => addNotification(title, message, type)}
              />
            </div>
        )}
      </div>

      {/* Notification Drawer Component */}
      <NotificationDrawer 
          isOpen={showNotifications} 
          onClose={() => setShowNotifications(false)}
          notifications={notifications}
          onMarkRead={markNotificationRead}
          onClearAll={clearAllNotifications}
      />

      {/* End Shift Modal */}
      {showEndShiftModal && currentUser && (
          <EndShiftModal 
              currentUser={currentUser}
              onConfirm={handleEndShift}
              onCancel={() => setShowEndShiftModal(false)}
          />
      )}
    </div>
  );
};

export default App;