import React, { useState, useEffect } from 'react';
import { Product, Employee, OnlineOrder, SalesReport } from '../../shared/types';
import { 
    TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, Users, 
    Clock, AlertTriangle, CheckCircle, ArrowUpRight, ArrowRight,
    BarChart3, Activity, Zap, Target, PieChart, Wifi, RefreshCw
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart as RechartsPie, Pie, Cell, LineChart, Line,
    RadialBarChart, RadialBar, Legend, ComposedChart
} from 'recharts';

interface DashboardProps {
    products: Product[];
    employees: Employee[];
    onlineOrders: OnlineOrder[];
    salesData: SalesReport[];
    onNavigate: (view: string) => void;
}

// Live data simulation hook - optimized with slower updates
const useLiveData = (initialValue: number, variance: number = 0.1) => {
    const [value, setValue] = useState(initialValue);
    
    useEffect(() => {
        const interval = setInterval(() => {
            setValue(prev => {
                const change = prev * variance * (Math.random() - 0.5);
                return Math.max(0, prev + change);
            });
        }, 5000); // Reduced from 3s to 5s for better performance
        return () => clearInterval(interval);
    }, [variance]);
    
    return value;
};

const Dashboard: React.FC<DashboardProps> = ({ 
    products, 
    employees, 
    onlineOrders, 
    salesData,
    onNavigate 
}) => {
    const [isLive, setIsLive] = useState(true);
    const [liveTime, setLiveTime] = useState(new Date());

    // Live clock
    useEffect(() => {
        const timer = setInterval(() => setLiveTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Calculate base metrics
    const todayRevenue = salesData.length > 0 ? salesData[salesData.length - 1].revenue : 12450;
    const yesterdayRevenue = salesData.length > 1 ? salesData[salesData.length - 2].revenue : 11200;
    const revenueChange = yesterdayRevenue > 0 ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue * 100).toFixed(1) : 0;
    const isRevenueUp = Number(revenueChange) >= 0;

    const todayOrders = salesData.length > 0 ? salesData[salesData.length - 1].orders : 156;
    const yesterdayOrders = salesData.length > 1 ? salesData[salesData.length - 2].orders : 142;
    const ordersChange = yesterdayOrders > 0 ? ((todayOrders - yesterdayOrders) / yesterdayOrders * 100).toFixed(1) : 0;
    const isOrdersUp = Number(ordersChange) >= 0;

    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const lowStockItems = products.filter(p => p.stock < 20);
    const clockedInStaff = employees.filter(e => e.status === 'Clocked In');
    const pendingOrders = onlineOrders.filter(o => o.status === 'Pending');

    const weeklyRevenue = salesData.reduce((sum, d) => sum + d.revenue, 0) || 87500;
    const weeklyOrders = salesData.reduce((sum, d) => sum + d.orders, 0) || 892;
    const avgOrderValue = weeklyOrders > 0 ? (weeklyRevenue / weeklyOrders).toFixed(2) : 98.09;

    // Live metrics with slight variations
    const liveRevenue = useLiveData(todayRevenue);
    const liveOrders = useLiveData(todayOrders);
    const liveVisitors = useLiveData(342);

    // Enhanced chart data
    const hourlyData = [
        { hour: '6AM', sales: 1200, orders: 12, visitors: 45 },
        { hour: '8AM', sales: 2800, orders: 28, visitors: 89 },
        { hour: '10AM', sales: 4200, orders: 42, visitors: 156 },
        { hour: '12PM', sales: 5600, orders: 58, visitors: 234 },
        { hour: '2PM', sales: 4100, orders: 41, visitors: 178 },
        { hour: '4PM', sales: 3800, orders: 38, visitors: 145 },
        { hour: '6PM', sales: 5200, orders: 52, visitors: 201 },
        { hour: '8PM', sales: 4500, orders: 45, visitors: 167 },
        { hour: 'Now', sales: Math.round(liveRevenue), orders: Math.round(liveOrders), visitors: Math.round(liveVisitors) },
    ];

    const categoryData = [
        { name: 'Beverages', value: 35, color: '#3B82F6' },
        { name: 'Snacks', value: 25, color: '#10B981' },
        { name: 'Hot Food', value: 20, color: '#F59E0B' },
        { name: 'Groceries', value: 12, color: '#8B5CF6' },
        { name: 'Others', value: 8, color: '#EC4899' },
    ];

    const weeklyTrend = [
        { day: 'Mon', revenue: 10500, target: 10000 },
        { day: 'Tue', revenue: 12300, target: 11000 },
        { day: 'Wed', revenue: 9800, target: 10500 },
        { day: 'Thu', revenue: 14200, target: 12000 },
        { day: 'Fri', revenue: 16800, target: 14000 },
        { day: 'Sat', revenue: 18500, target: 16000 },
        { day: 'Sun', revenue: 15400, target: 13000 },
    ];

    const performanceData = [
        { name: 'Sales Target', value: 78, fill: '#3B82F6' },
        { name: 'Customer Satisfaction', value: 92, fill: '#10B981' },
        { name: 'Staff Efficiency', value: 85, fill: '#8B5CF6' },
    ];

    const realtimeMetrics = [
        { label: 'Active Sessions', value: Math.round(liveVisitors), icon: Users, color: 'blue', trend: '+12%' },
        { label: 'Cart Abandonment', value: '23%', icon: ShoppingCart, color: 'orange', trend: '-5%' },
        { label: 'Conversion Rate', value: '4.2%', icon: Target, color: 'green', trend: '+0.8%' },
        { label: 'Avg Session Time', value: '8m 32s', icon: Clock, color: 'purple', trend: '+1m' },
    ];

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-gray-900 text-white p-3 rounded-lg shadow-xl border border-gray-700">
                    <p className="font-semibold">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <p key={index} className="text-sm" style={{ color: entry.color }}>
                            {entry.name}: {entry.name.includes('revenue') || entry.name === 'sales' ? '₱' : ''}{entry.value.toLocaleString()}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="h-full overflow-auto bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header with Live Indicator */}
            <div className="bg-white border-b px-6 py-5 sticky top-0 z-10 backdrop-blur-lg bg-white/95">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold text-gray-900">Live Dashboard</h1>
                            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${isLive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                                {isLive ? 'LIVE' : 'PAUSED'}
                            </div>
                        </div>
                        <p className="text-gray-500 mt-1">Real-time analytics and insights</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsLive(!isLive)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                isLive ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-brand-600 text-white hover:bg-brand-700'
                            }`}
                        >
                            {isLive ? <RefreshCw className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
                            {isLive ? 'Pause' : 'Go Live'}
                        </button>
                        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-lg">
                            <Clock className="w-4 h-4" />
                            <span className="font-mono font-medium">{liveTime.toLocaleTimeString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-6">
                {/* Live Key Metrics with Animated Values */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Today's Revenue - Animated */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden transform hover:scale-105 hover:-translate-y-1 animate-fade-in-up" style={{animationDelay: '0.1s'}}>
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-200">
                                <DollarSign className="w-6 h-6 text-white" />
                            </div>
                            <div className={`flex items-center gap-1 text-sm font-medium ${isRevenueUp ? 'text-green-600' : 'text-red-600'}`}>
                                {isRevenueUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                {revenueChange}%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 tabular-nums">
                            ₱{Math.round(liveRevenue).toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                            Today's Revenue
                            {isLive && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />}
                        </div>
                        {/* Mini sparkline */}
                        <div className="mt-4 h-8">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={hourlyData.slice(-5)}>
                                    <Area type="monotone" dataKey="sales" stroke="#10B981" fill="#D1FAE5" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Today's Orders */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden transform hover:scale-105 hover:-translate-y-1 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                                <ShoppingCart className="w-6 h-6 text-white" />
                            </div>
                            <div className={`flex items-center gap-1 text-sm font-medium ${isOrdersUp ? 'text-green-600' : 'text-red-600'}`}>
                                {isOrdersUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                {ordersChange}%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 tabular-nums">{Math.round(liveOrders)}</div>
                        <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                            Today's Orders
                            {isLive && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />}
                        </div>
                        <div className="mt-4 h-8">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={hourlyData.slice(-5)}>
                                    <Area type="monotone" dataKey="orders" stroke="#3B82F6" fill="#DBEAFE" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Active Visitors */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden transform hover:scale-105 hover:-translate-y-1 animate-fade-in-up" style={{animationDelay: '0.3s'}}>
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-200">
                                <Users className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                                <Activity className="w-4 h-4" />
                                Active
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900 tabular-nums">{Math.round(liveVisitors)}</div>
                        <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                            Active Visitors
                            {isLive && <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />}
                        </div>
                        <div className="mt-4 h-8">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={hourlyData.slice(-5)}>
                                    <Area type="monotone" dataKey="visitors" stroke="#8B5CF6" fill="#EDE9FE" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Conversion Rate */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-xl transition-all duration-300 group relative overflow-hidden transform hover:scale-105 hover:-translate-y-1 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
                        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-200">
                                <Target className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                                <TrendingUp className="w-4 h-4" />
                                +0.8%
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-gray-900">4.2%</div>
                        <div className="text-sm text-gray-500 mt-1">Conversion Rate</div>
                        <div className="mt-4">
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-1000" style={{ width: '42%' }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Hourly Sales Chart - Large */}
                    <div className="lg:col-span-2 bg-white rounded-2xl p-6 border shadow-sm hover:shadow-lg transition-all duration-300 animate-fade-in-up" style={{animationDelay: '0.5s'}}>
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Today's Sales Performance</h2>
                                <p className="text-sm text-gray-500">Hourly breakdown with real-time updates</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full" />
                                    <span className="text-gray-600">Sales</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                                    <span className="text-gray-600">Visitors</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={hourlyData}>
                                    <defs>
                                        <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                    <XAxis dataKey="hour" stroke="#9CA3AF" fontSize={12} />
                                    <YAxis yAxisId="left" stroke="#9CA3AF" fontSize={12} />
                                    <YAxis yAxisId="right" orientation="right" stroke="#9CA3AF" fontSize={12} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area 
                                        yAxisId="left"
                                        type="monotone" 
                                        dataKey="sales" 
                                        stroke="#3B82F6" 
                                        fill="url(#salesGradient)"
                                        strokeWidth={3}
                                    />
                                    <Line 
                                        yAxisId="right"
                                        type="monotone" 
                                        dataKey="visitors" 
                                        stroke="#10B981" 
                                        strokeWidth={2}
                                        dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 6, fill: '#10B981' }}
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Sales by Category - Donut Chart */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Sales by Category</h2>
                                <p className="text-sm text-gray-500">Today's distribution</p>
                            </div>
                            <PieChart className="w-5 h-5 text-gray-400" />
                        </div>
                        
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <RechartsPie>
                                    <Pie
                                        data={categoryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </RechartsPie>
                            </ResponsiveContainer>
                        </div>
                        
                        <div className="space-y-2 mt-4">
                            {categoryData.map((cat, idx) => (
                                <div key={idx} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                                        <span className="text-sm text-gray-600">{cat.name}</span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900">{cat.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Weekly Trend & Performance */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Weekly Revenue vs Target */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Weekly Revenue vs Target</h2>
                                <p className="text-sm text-gray-500">Performance against goals</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded" />
                                    <span className="text-gray-600">Revenue</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-gray-300 rounded" />
                                    <span className="text-gray-600">Target</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={weeklyTrend} barCategoryGap="20%">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                                    <XAxis dataKey="day" stroke="#9CA3AF" fontSize={12} />
                                    <YAxis stroke="#9CA3AF" fontSize={12} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="target" fill="#E5E7EB" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Performance Radial Chart */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Performance Metrics</h2>
                                <p className="text-sm text-gray-500">Key indicators</p>
                            </div>
                            <Zap className="w-5 h-5 text-amber-500" />
                        </div>
                        
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius="30%" 
                                    outerRadius="100%" 
                                    data={performanceData}
                                    startAngle={180}
                                    endAngle={0}
                                >
                                    <RadialBar
                                        background
                                        dataKey="value"
                                        cornerRadius={10}
                                    />
                                    <Tooltip />
                                </RadialBarChart>
                            </ResponsiveContainer>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mt-2">
                            {performanceData.map((item, idx) => (
                                <div key={idx} className="text-center">
                                    <div className="text-2xl font-bold" style={{ color: item.fill }}>{item.value}%</div>
                                    <div className="text-xs text-gray-500">{item.name}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Real-time Metrics Strip */}
                <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                        <Activity className="w-5 h-5 text-green-400" />
                        <h2 className="text-lg font-bold text-white">Real-time Metrics</h2>
                        {isLive && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {realtimeMetrics.map((metric, idx) => (
                            <div key={idx} className="bg-white/10 backdrop-blur rounded-xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <metric.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-white tabular-nums">{metric.value}</div>
                                        <div className="text-xs text-gray-400">{metric.label}</div>
                                    </div>
                                </div>
                                <div className={`text-xs font-medium mt-2 ${metric.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                    {metric.trend} from last hour
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions & Alerts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Quick Actions */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
                        <div className="space-y-3">
                            <button 
                                onClick={() => onNavigate('POS')}
                                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-brand-50 to-brand-100 hover:from-brand-100 hover:to-brand-200 transition-all group"
                            >
                                <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center shadow-lg shadow-brand-200">
                                    <ShoppingCart className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-semibold text-gray-900">New Sale</div>
                                    <div className="text-sm text-gray-500">Open POS Terminal</div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-brand-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </button>

                            <button 
                                onClick={() => onNavigate('INVENTORY')}
                                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-all group"
                            >
                                <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-200">
                                    <Package className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-semibold text-gray-900">Manage Inventory</div>
                                    <div className="text-sm text-gray-500">{lowStockItems.length} items need attention</div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </button>

                            <button 
                                onClick={() => onNavigate('ONLINE')}
                                className="w-full flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-teal-50 to-teal-100 hover:from-teal-100 hover:to-teal-200 transition-all group"
                            >
                                <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center shadow-lg shadow-teal-200">
                                    <Wifi className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="font-semibold text-gray-900">Online Orders</div>
                                    <div className="text-sm text-gray-500">{pendingOrders.length} pending orders</div>
                                </div>
                                <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-teal-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                            </button>
                        </div>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-orange-500" />
                                Low Stock Alerts
                            </h2>
                            <span className="bg-orange-100 text-orange-700 text-sm font-bold px-2.5 py-1 rounded-full">
                                {lowStockItems.length}
                            </span>
                        </div>
                        
                        {lowStockItems.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                                <p>All products are well stocked!</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-64 overflow-auto">
                                {lowStockItems.slice(0, 4).map(item => (
                                    <div key={item.id} className="flex items-center gap-3 p-3 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors">
                                        <div className="w-10 h-10 bg-white rounded-lg overflow-hidden shadow">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Package className="w-5 h-5 text-gray-400 m-auto mt-2.5" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-gray-900 truncate">{item.name}</div>
                                            <div className="text-sm text-gray-500">{item.category}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-red-600">{item.stock}</div>
                                            <div className="text-xs text-gray-500">left</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Staff On Duty */}
                    <div className="bg-white rounded-2xl p-6 border shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Users className="w-5 h-5 text-teal-500" />
                                Staff On Duty
                            </h2>
                            <span className="bg-teal-100 text-teal-700 text-sm font-bold px-2.5 py-1 rounded-full">
                                {clockedInStaff.length}
                            </span>
                        </div>
                        
                        {clockedInStaff.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                <p>No staff currently clocked in</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {clockedInStaff.slice(0, 4).map(emp => (
                                    <div key={emp.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                        <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center text-white font-bold shadow">
                                            {emp.name.charAt(0)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{emp.name}</div>
                                            <div className="text-sm text-gray-500">{emp.role}</div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                            <span className="text-xs text-green-600 font-medium">Active</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
