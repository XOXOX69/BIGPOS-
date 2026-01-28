import React, { useState, useEffect } from 'react';
import { SalesReport, Employee } from '../../shared/types';
import { analyzeSales, askBusinessAssistant } from '../../backend/ai';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { 
  Bot, TrendingUp, DollarSign, Package, BarChart3, Star, Clock, 
  Receipt, FileText, Download, ArrowUpRight, ArrowDownRight, Calendar,
  Filter, Printer, Users, User, CheckCircle, Send, Brain, Target, 
  Zap, PieChart as PieChartIcon, AlertTriangle, Award, FileSpreadsheet,
  Mail, Smartphone, Globe, RefreshCw
} from 'lucide-react';

interface AnalyticsProps {
  salesData: SalesReport[];
  employees: Employee[];
  initialView?: AnalyticsView;
}

type AnalyticsView = 'sales_trend' | 'popular_items' | 'shifts' | 'receipts' | 'taxes' | 'export';

const Analytics: React.FC<AnalyticsProps> = ({ salesData, employees, initialView = 'sales_trend' }) => {
  const [currentView, setCurrentView] = useState<AnalyticsView>(initialView);
  const [aiAnalysis, setAiAnalysis] = useState<string>('Loading AI insights...');
  const [chatQuery, setChatQuery] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [isChatting, setIsChatting] = useState(false);

  useEffect(() => {
    // Initial analysis
    analyzeSales(salesData).then(setAiAnalysis);
  }, [salesData]);

  const handleAskAssistant = async () => {
    if (!chatQuery.trim()) return;
    setIsChatting(true);
    const context = `Sales Data last 7 days: ${JSON.stringify(salesData)}`;
    const response = await askBusinessAssistant(chatQuery, context);
    setChatResponse(response);
    setIsChatting(false);
  };

  const totalRevenue = salesData.reduce((acc, curr) => acc + curr.revenue, 0);
  const totalOrders = salesData.reduce((acc, curr) => acc + curr.orders, 0);
  const activeStaff = employees.filter(e => e.status === 'Clocked In');
  
  // Mock Data
  const popularItemsData = [
      { name: 'Signature Burger', value: 450, color: '#ef4444' },
      { name: 'Cheese Fries', value: 320, color: '#f97316' },
      { name: 'Vanilla Shake', value: 210, color: '#eab308' },
      { name: 'Cola Zero', value: 180, color: '#3b82f6' },
      { name: 'Chicken Wrap', value: 150, color: '#a855f7' },
  ];

  const shiftsData = [
      { id: 'SH-1023', employee: 'Sarah Connor', date: '2023-10-28', expected: 450.00, actual: 450.00, variance: 0, status: 'Balanced' },
      { id: 'SH-1022', employee: 'John Doe', date: '2023-10-28', expected: 320.50, actual: 315.00, variance: -5.50, status: 'Shortage' },
      { id: 'SH-1021', employee: 'John Doe', date: '2023-10-27', expected: 500.00, actual: 502.00, variance: 2.00, status: 'Overage' },
  ];

  const renderSidebar = () => null;

  const renderContent = () => {
      switch(currentView) {
          case 'sales_trend':
              return (
                  <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          <div className="bg-white p-6 rounded-xl shadow-sm border">
                              <p className="text-gray-500 font-bold text-sm">Total Revenue (7 Days)</p>
                              <p className="text-3xl font-bold text-gray-900 mt-2">₱{totalRevenue.toLocaleString()}</p>
                              <div className="flex items-center gap-1 text-green-600 text-sm font-bold mt-2">
                                  <ArrowUpRight className="w-4 h-4"/> +12.5% vs last week
                              </div>
                          </div>
                          <div className="bg-white p-6 rounded-xl shadow-sm border">
                              <p className="text-gray-500 font-bold text-sm">Total Orders</p>
                              <p className="text-3xl font-bold text-gray-900 mt-2">{totalOrders}</p>
                              <div className="flex items-center gap-1 text-green-600 text-sm font-bold mt-2">
                                  <ArrowUpRight className="w-4 h-4"/> +5.2% vs last week
                              </div>
                          </div>
                          <div className="bg-white p-6 rounded-xl shadow-sm border">
                              <p className="text-gray-500 font-bold text-sm">Avg. Order Value</p>
                              <p className="text-3xl font-bold text-gray-900 mt-2">₱{(totalRevenue / (totalOrders || 1)).toFixed(2)}</p>
                              <div className="flex items-center gap-1 text-red-600 text-sm font-bold mt-2">
                                  <ArrowDownRight className="w-4 h-4"/> -2.1% vs last week
                              </div>
                          </div>
                          {/* Active Staff Card */}
                          <div className="bg-white p-5 rounded-xl shadow-sm border flex flex-col h-full">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-green-500 text-white p-2.5 rounded-xl shadow-sm">
                                            <Users className="w-5 h-5"/>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900 text-base">Currently Working</h3>
                                            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Active Staff Members</p>
                                        </div>
                                    </div>
                                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                        {activeStaff.length} Online
                                    </span>
                                </div>
                                
                                <div className="flex-1 flex flex-col justify-center items-center">
                                    {activeStaff.length === 0 ? (
                                        <div className="text-center text-gray-300 py-2">
                                            <User className="w-10 h-10 mx-auto mb-2 opacity-50"/>
                                            <p className="font-medium text-sm text-gray-400">No staff currently online</p>
                                            <p className="text-[10px] text-gray-300">Active staff will appear here</p>
                                        </div>
                                    ) : (
                                        <div className="w-full space-y-2 overflow-y-auto max-h-[120px] pr-1">
                                            {activeStaff.map(staff => (
                                                <div key={staff.id} className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700 overflow-hidden text-xs">
                                                        {staff.imageUrl ? <img src={staff.imageUrl} className="w-full h-full object-cover" alt={staff.name}/> : staff.name.charAt(0)}
                                                    </div>
                                                    <div className="overflow-hidden flex-1">
                                                        <p className="font-bold text-sm text-gray-900 truncate">{staff.name}</p>
                                                        <p className="text-[10px] text-gray-500 truncate">{staff.role}</p>
                                                    </div>
                                                    {staff.lastClockIn && (
                                                        <div className="text-[10px] text-green-600 font-bold bg-green-50 px-1.5 py-0.5 rounded border border-green-100">
                                                            {new Date(staff.lastClockIn).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                          </div>
                      </div>

                      <div className="bg-white p-6 rounded-xl shadow-sm border h-[400px]">
                          <h3 className="font-bold text-lg mb-6">Revenue Overview</h3>
                          <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={salesData}>
                                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#6b7280'}} />
                                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#6b7280'}} tickFormatter={(value) => `₱${value}`} />
                                  <Tooltip 
                                      contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}}
                                      formatter={(value: number) => [`₱${value}`, 'Revenue']}
                                  />
                                  <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#fff'}} />
                              </LineChart>
                          </ResponsiveContainer>
                      </div>

                      {/* AI Analysis Card */}
                      <div className="bg-white border border-purple-100 p-6 rounded-xl">
                          <div className="flex items-start gap-4">
                              <div className="bg-white p-3 rounded-full shadow-sm text-purple-600 border">
                                  <Bot className="w-6 h-6"/>
                              </div>
                              <div className="flex-1">
                                  <h3 className="font-bold text-lg text-purple-900 mb-2">AI Business Insights</h3>
                                  <div className="prose prose-sm text-purple-800">
                                      {aiAnalysis.split('\n').map((line, i) => (
                                          <p key={i} className="mb-1">{line}</p>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              );
        case 'popular_items':
            return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col items-center justify-center">
                         <h3 className="font-bold text-lg mb-6 w-full text-left">Top Selling Items</h3>
                         <div className="w-full h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={popularItemsData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {popularItemsData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                         </div>
                         <div className="grid grid-cols-2 gap-4 w-full mt-6">
                             {popularItemsData.map((item, idx) => (
                                 <div key={idx} className="flex items-center gap-2 text-sm">
                                     <div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}></div>
                                     <span className="text-gray-600 font-medium">{item.name}</span>
                                     <span className="ml-auto font-bold text-gray-900">{item.value}</span>
                                 </div>
                             ))}
                         </div>
                    </div>
                </div>
            );
        case 'shifts':
            return (
                <div className="space-y-6">
                    {/* Shift Performance Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-green-100 p-2 rounded-lg">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                </div>
                                <span className="text-xs font-bold text-green-600 uppercase">Balanced</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">85%</p>
                            <p className="text-sm text-gray-500 mt-1">Shifts match expected cash</p>
                        </div>
                        
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-blue-100 p-2 rounded-lg">
                                    <Clock className="w-5 h-5 text-blue-600" />
                                </div>
                                <span className="text-xs font-bold text-blue-600 uppercase">Avg Duration</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">8.2h</p>
                            <p className="text-sm text-gray-500 mt-1">Average shift length</p>
                        </div>
                        
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-purple-100 p-2 rounded-lg">
                                    <Award className="w-5 h-5 text-purple-600" />
                                </div>
                                <span className="text-xs font-bold text-purple-600 uppercase">Top Performer</span>
                            </div>
                            <p className="text-xl font-black text-gray-900 truncate">Sarah Connor</p>
                            <p className="text-sm text-gray-500 mt-1">100% accuracy this week</p>
                        </div>
                    </div>
                    
                    {/* Shift Reports Table */}
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h3 className="font-bold text-lg">Recent Shift Reports</h3>
                            <button className="text-brand-600 font-bold text-sm hover:underline">View All History</button>
                        </div>
                        <table className="w-full text-left text-sm md:text-base">
                            <thead className="bg-white text-gray-600 font-medium border-b">
                                <tr>
                                    <th className="p-4">Shift ID</th>
                                    <th className="p-4">Employee</th>
                                    <th className="p-4">Date</th>
                                    <th className="p-4 text-right">Expected</th>
                                    <th className="p-4 text-right">Actual</th>
                                    <th className="p-4 text-right">Variance</th>
                                    <th className="p-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {shiftsData.map(shift => (
                                    <tr key={shift.id} className="hover:bg-white">
                                        <td className="p-4 font-bold text-gray-900">{shift.id}</td>
                                        <td className="p-4">{shift.employee}</td>
                                        <td className="p-4 text-gray-500">{shift.date}</td>
                                        <td className="p-4 text-right">₱{shift.expected.toFixed(2)}</td>
                                        <td className="p-4 text-right">₱{shift.actual.toFixed(2)}</td>
                                        <td className={`p-4 text-right font-bold ${shift.variance === 0 ? 'text-gray-400' : shift.variance < 0 ? 'text-red-500' : 'text-green-500'}`}>
                                            {shift.variance > 0 ? '+' : ''}{shift.variance.toFixed(2)}
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                                shift.status === 'Balanced' ? 'bg-green-100 text-green-700' : 
                                                shift.status === 'Shortage' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                            }`}>
                                                {shift.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        case 'receipts':
            return (
                <div className="space-y-6">
                    {/* Transaction Analytics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-2">
                                <Receipt className="w-5 h-5 text-blue-600" />
                                <span className="text-xs font-bold text-gray-500 uppercase">Total Transactions</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">{totalOrders}</p>
                            <p className="text-xs text-green-600 font-bold mt-2">+8.2% from last period</p>
                        </div>
                        
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-2">
                                <DollarSign className="w-5 h-5 text-green-600" />
                                <span className="text-xs font-bold text-gray-500 uppercase">Avg Transaction</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">₱{(totalRevenue / (totalOrders || 1)).toFixed(0)}</p>
                            <p className="text-xs text-red-600 font-bold mt-2">-3.1% from last period</p>
                        </div>
                        
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-2">
                                <Zap className="w-5 h-5 text-yellow-600" />
                                <span className="text-xs font-bold text-gray-500 uppercase">Peak Hour</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">12-2PM</p>
                            <p className="text-xs text-gray-600 font-bold mt-2">245 transactions</p>
                        </div>
                        
                        <div className="bg-white p-5 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-2">
                                <Target className="w-5 h-5 text-purple-600" />
                                <span className="text-xs font-bold text-gray-500 uppercase">Payment Mix</span>
                            </div>
                            <div className="flex gap-2 mt-2">
                                <div className="flex-1 bg-blue-100 rounded px-2 py-1 text-center">
                                    <p className="text-xs font-bold text-blue-700">Cash 45%</p>
                                </div>
                                <div className="flex-1 bg-green-100 rounded px-2 py-1 text-center">
                                    <p className="text-xs font-bold text-green-700">Card 35%</p>
                                </div>
                                <div className="flex-1 bg-purple-100 rounded px-2 py-1 text-center">
                                    <p className="text-xs font-bold text-purple-700">E-Wallet 20%</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Transaction Log Table */}
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h3 className="font-bold text-lg">Recent Transactions</h3>
                            <div className="flex gap-2">
                                <button className="text-sm font-bold text-gray-600 hover:text-brand-600 flex items-center gap-1">
                                    <Filter className="w-4 h-4" /> Filter
                                </button>
                                <button className="text-sm font-bold text-gray-600 hover:text-brand-600 flex items-center gap-1">
                                    <Download className="w-4 h-4" /> Export
                                </button>
                            </div>
                        </div>
                        <div className="p-6 text-center text-gray-500">
                            <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="font-medium">Transaction logs will appear here</p>
                            <p className="text-sm text-gray-400 mt-1">Connect to your payment system to view live data</p>
                        </div>
                    </div>
                </div>
            );
        case 'taxes':
            return (
                <div className="space-y-6">
                    {/* Tax Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="bg-blue-100 p-2 rounded-lg">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                </div>
                                <span className="text-sm font-bold text-gray-500">Total Sales (VAT Inclusive)</span>
                            </div>
                            <p className="text-3xl font-black text-gray-900">₱{totalRevenue.toLocaleString()}</p>
                            <p className="text-xs text-gray-500 mt-2">Last 7 days</p>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="bg-green-100 p-2 rounded-lg">
                                    <FileSpreadsheet className="w-5 h-5 text-green-600" />
                                </div>
                                <span className="text-sm font-bold text-gray-500">VAT Collected (12%)</span>
                            </div>
                            <p className="text-3xl font-black text-green-600">₱{(totalRevenue * 0.12).toLocaleString(undefined, {maximumFractionDigits: 2})}</p>
                            <p className="text-xs text-gray-500 mt-2">Payable to BIR</p>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="bg-purple-100 p-2 rounded-lg">
                                    <Calendar className="w-5 h-5 text-purple-600" />
                                </div>
                                <span className="text-sm font-bold text-gray-500">Next Filing Date</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">Feb 25, 2026</p>
                            <p className="text-xs text-orange-600 font-bold mt-2">28 days remaining</p>
                        </div>
                    </div>
                    
                    {/* BIR Form Generation */}
                    <div className="bg-white rounded-xl shadow-sm border">
                        <div className="p-6 border-b">
                            <h3 className="font-bold text-lg">BIR Report Generator</h3>
                            <p className="text-sm text-gray-500 mt-1">Generate official tax reports for Philippine BIR compliance</p>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <button className="p-4 border-2 border-gray-200 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all text-left group">
                                <div className="flex items-center gap-3 mb-2">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    <span className="font-bold text-gray-900">2307 Form</span>
                                </div>
                                <p className="text-sm text-gray-500">Certificate of Creditable Tax Withheld at Source</p>
                                <div className="mt-3 flex items-center gap-2 text-brand-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Download className="w-4 h-4" />
                                    <span>Generate PDF</span>
                                </div>
                            </button>
                            
                            <button className="p-4 border-2 border-gray-200 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all text-left group">
                                <div className="flex items-center gap-3 mb-2">
                                    <FileSpreadsheet className="w-5 h-5 text-green-600" />
                                    <span className="font-bold text-gray-900">Sales Summary</span>
                                </div>
                                <p className="text-sm text-gray-500">Monthly VAT-able and VAT-exempt sales report</p>
                                <div className="mt-3 flex items-center gap-2 text-brand-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Download className="w-4 h-4" />
                                    <span>Generate Excel</span>
                                </div>
                            </button>
                            
                            <button className="p-4 border-2 border-gray-200 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all text-left group">
                                <div className="flex items-center gap-3 mb-2">
                                    <BarChart3 className="w-5 h-5 text-purple-600" />
                                    <span className="font-bold text-gray-900">Purchase Journal</span>
                                </div>
                                <p className="text-sm text-gray-500">Record of business purchases and expenses</p>
                                <div className="mt-3 flex items-center gap-2 text-brand-600 font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Download className="w-4 h-4" />
                                    <span>Generate Report</span>
                                </div>
                            </button>
                        </div>
                    </div>
                    
                    {/* Tax Insights */}
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6">
                        <div className="flex items-start gap-4">
                            <div className="bg-white p-3 rounded-full shadow-sm">
                                <AlertTriangle className="w-6 h-6 text-orange-600" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg text-gray-900 mb-2">Tax Compliance Alert</h3>
                                <p className="text-sm text-gray-700 mb-3">Your VAT payable for January 2026 is ₱{(totalRevenue * 0.12).toLocaleString(undefined, {maximumFractionDigits: 2})}. Ensure timely filing to avoid penalties.</p>
                                <button className="bg-white text-brand-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-50 border border-brand-200">
                                    View Filing Guidelines
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        default:
            return <div className="p-12 text-center text-gray-500">Feature coming soon in this demo.</div>;
      }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 capitalize">{currentView.replace('_', ' ')}</h2>
                <p className="text-gray-500">Real-time data analysis.</p>
            </div>
            
            <div className="flex gap-2">
                 <button className="bg-white border text-gray-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-white">
                     <Calendar className="w-4 h-4"/> Last 7 Days
                 </button>
                 <button className="bg-white border text-gray-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-white">
                     <Download className="w-4 h-4"/> Export
                 </button>
            </div>
        </div>

        {renderContent()}

        {/* AI Chat Assistant (Floating) */}
        <div className="mt-8 bg-white border rounded-xl shadow-sm overflow-hidden">
             <div className="p-4 bg-white border-b flex items-center gap-2">
                 <Bot className="w-5 h-5 text-brand-600"/>
                 <h3 className="font-bold text-gray-800">Ask Business Assistant</h3>
             </div>
             <div className="p-4">
                 {chatResponse && (
                     <div className="mb-4 p-4 bg-purple-50 text-purple-900 rounded-lg text-sm border border-purple-100">
                         <strong>AI:</strong> {chatResponse}
                     </div>
                 )}
                 <div className="flex gap-2">
                     <input 
                        type="text" 
                        value={chatQuery}
                        onChange={(e) => setChatQuery(e.target.value)}
                        placeholder="Ask about sales, trends, or staff performance..."
                        className="flex-1 border rounded-lg p-3 text-base focus:ring-2 focus:ring-brand-500 outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && handleAskAssistant()}
                     />
                     <button 
                        onClick={handleAskAssistant}
                        disabled={isChatting}
                        className="bg-brand-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-brand-700 disabled:opacity-50"
                     >
                         {isChatting ? 'Thinking...' : <Send className="w-5 h-5"/>}
                     </button>
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;