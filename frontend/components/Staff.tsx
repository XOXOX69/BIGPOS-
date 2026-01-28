import React, { useState, useRef, useEffect } from 'react';
import { Employee, ShiftReport } from '../../shared/types';
import { 
  Camera, UserCheck, Clock, ShieldCheck, FileText, AlertCircle, 
  Plus, UserPlus, Briefcase, Mail, Users, TrendingUp, Shield, 
  BarChart, Lock, Check, X, CalendarClock
} from 'lucide-react';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface StaffProps {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  currentUser: Employee;
  onNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning') => void;
  initialView?: StaffView;
}

type StaffView = 'time_clock' | 'employees' | 'performance' | 'access_rights' | 'shifts';

const Staff: React.FC<StaffProps> = ({ employees, setEmployees, currentUser, onNotification, initialView = 'time_clock' }) => {
  const [currentView, setCurrentView] = useState<StaffView>(initialView);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // New Employee Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEmployeeForm, setNewEmployeeForm] = useState({
      name: '',
      email: '',
      role: 'Cashier',
      phone: ''
  });

  // Mock Data for Performance/Smart Management
  const workloadData = [
    { hour: '8 AM', transactions: 12 },
    { hour: '10 AM', transactions: 45 },
    { hour: '12 PM', transactions: 85 },
    { hour: '2 PM', transactions: 60 },
    { hour: '4 PM', transactions: 35 },
    { hour: '6 PM', transactions: 90 },
    { hour: '8 PM', transactions: 50 },
  ];

  const employeePerformance = [
      { id: '1', name: 'Sarah Connor', revenue: 12540.50, transactions: 420, hours: 160 },
      { id: '2', name: 'John Doe', revenue: 8400.00, transactions: 310, hours: 145 },
      { id: '3', name: 'Mike Smith', revenue: 0, transactions: 0, hours: 160 }, // Stock role
  ];

  const permissions = [
      { task: 'Process Sales (POS)', admin: true, manager: true, cashier: true, stock: false },
      { task: 'Issue Refunds', admin: true, manager: true, cashier: false, stock: false },
      { task: 'View Analytics', admin: true, manager: true, cashier: false, stock: false },
      { task: 'Manage Inventory', admin: true, manager: true, cashier: false, stock: true },
      { task: 'Manage Staff', admin: true, manager: false, cashier: false, stock: false },
      { task: 'System Settings', admin: true, manager: false, cashier: false, stock: false },
  ];

  // --- Camera & Time Clock Logic ---
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, 320, 240);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleClockInOut = () => {
    if (!selectedEmployeeId || !capturedImage) return;
    
    const employee = employees.find(e => e.id === selectedEmployeeId);
    if (!employee) return;

    const isClockingIn = employee.status === 'Clocked Out';
    
    setEmployees(prev => prev.map(emp => {
      if (emp.id === selectedEmployeeId) {
        return {
          ...emp,
          status: isClockingIn ? 'Clocked In' : 'Clocked Out',
          lastClockIn: isClockingIn ? new Date().toISOString() : emp.lastClockIn,
          imageUrl: capturedImage // Store the selfie
        };
      }
      return emp;
    }));
    
    const action = isClockingIn ? 'Clocked In' : 'Clocked Out';
    if (onNotification) {
        onNotification(
            `Staff Attendance: ${employee.name}`,
            `${employee.name} has successfully ${action}.`,
            'success'
        );
    } else {
        alert(`Successfully ${action}!`);
    }

    setCapturedImage(null);
    setSelectedEmployeeId('');
  };

  const handleCreateEmployee = (e: React.FormEvent) => {
      e.preventDefault();
      const newEmp: Employee = {
          id: `E-${Math.floor(Math.random() * 10000)}`,
          name: newEmployeeForm.name,
          email: newEmployeeForm.email,
          role: newEmployeeForm.role as any,
          phone: newEmployeeForm.phone,
          status: 'Clocked Out'
      };
      
      setEmployees([...employees, newEmp]);
      setShowAddModal(false);
      setNewEmployeeForm({ name: '', email: '', role: 'Cashier', phone: '' });
      
      if (onNotification) {
          onNotification('Employee Created', `${newEmp.name} has been added as a ${newEmp.role}.`, 'success');
      }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  // --- Render Sub-Components ---

  const renderTimeClock = () => (
      <div className="flex-1 p-6 overflow-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Time Clock</h2>
          <div className="max-w-3xl mx-auto space-y-6">
             <div className="bg-white rounded-xl shadow-sm p-6 md:p-8 border">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Camera className="text-brand-600 w-6 h-6"/> Selfie Check-In
                </h2>
                <div className="space-y-6">
                    <div>
                        <label className="block text-base font-medium text-gray-700 mb-2">Select Employee</label>
                        <select 
                            className="w-full border rounded-lg p-3 bg-white text-base"
                            value={selectedEmployeeId}
                            onChange={(e) => {
                                setSelectedEmployeeId(e.target.value);
                                setCapturedImage(null);
                                setCameraActive(false);
                            }}
                        >
                            <option value="">-- Select your name --</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} ({emp.status})</option>
                            ))}
                        </select>
                    </div>

                    {selectedEmployeeId && (
                        <div className="flex flex-col items-center gap-6 border rounded-xl p-4 md:p-6 bg-white">
                            {!capturedImage ? (
                                <>
                                    <div className="relative w-full max-w-sm aspect-[4/3] bg-black rounded-lg overflow-hidden flex items-center justify-center">
                                        {cameraActive ? (
                                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-gray-500 flex flex-col items-center">
                                                <Camera className="w-12 h-12 mb-3"/>
                                                <span className="text-lg">Camera Inactive</span>
                                            </div>
                                        )}
                                        <canvas ref={canvasRef} width="320" height="240" className="hidden" />
                                    </div>
                                    
                                    {!cameraActive ? (
                                        <button onClick={startCamera} className="w-full md:w-auto bg-brand-600 text-white px-8 py-3 rounded-xl font-bold text-lg">
                                            Start Camera
                                        </button>
                                    ) : (
                                        <button onClick={capturePhoto} className="w-full md:w-auto bg-brand-600 text-white px-8 py-3 rounded-xl font-bold text-lg">
                                            Take Selfie
                                        </button>
                                    )}
                                </>
                            ) : (
                                <>
                                     <div className="relative w-full max-w-sm aspect-[4/3] rounded-lg overflow-hidden border-4 border-brand-500">
                                         <img src={capturedImage} alt="Selfie" className="w-full h-full object-cover" />
                                         <div className="absolute bottom-3 right-3 bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2 shadow-sm">
                                             <ShieldCheck className="w-4 h-4"/> Verified
                                         </div>
                                     </div>
                                     <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                                         <button onClick={() => setCapturedImage(null)} className="text-gray-500 underline text-base font-medium py-2">Retake</button>
                                         <button 
                                            onClick={handleClockInOut} 
                                            className={`px-8 py-3 rounded-xl font-bold text-lg text-white shadow-lg transform transition active:scale-95 ${
                                                employees.find(e => e.id === selectedEmployeeId)?.status === 'Clocked Out' 
                                                ? 'bg-green-600 hover:bg-green-700' 
                                                : 'bg-red-600 hover:bg-red-700'
                                            }`}
                                         >
                                            {employees.find(e => e.id === selectedEmployeeId)?.status === 'Clocked Out' ? 'CLOCK IN' : 'CLOCK OUT'}
                                         </button>
                                     </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
             </div>

             <div className="bg-white rounded-xl shadow-sm p-6 md:p-8 border">
                 <h3 className="font-bold text-xl mb-6">Active Staff</h3>
                 <div className="space-y-4">
                     {employees.map(emp => (
                         <div key={emp.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-white transition">
                             <div className="flex items-center gap-4">
                                 <div className={`w-12 h-12 rounded-full flex items-center justify-center ${emp.status === 'Clocked In' ? 'bg-green-100 text-green-700' : 'bg-white border text-gray-400'}`}>
                                     <UserCheck className="w-6 h-6"/>
                                 </div>
                                 <div>
                                     <p className="font-bold text-lg text-gray-900">{emp.name}</p>
                                     <p className="text-sm text-gray-500">{emp.role}</p>
                                 </div>
                             </div>
                             <div className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                                 emp.status === 'Clocked In' ? 'bg-green-100 text-green-800' : 'bg-white border text-gray-500'
                             }`}>
                                 {emp.status}
                             </div>
                         </div>
                     ))}
                 </div>
             </div>
          </div>
      </div>
  );

  const renderEmployees = () => (
      <div className="flex-1 p-6 overflow-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                  <h2 className="text-3xl font-bold text-gray-900">Employee Management</h2>
                  <p className="text-base text-gray-500 mt-1">Add, remove and manage your staff members.</p>
              </div>
              {currentUser.role === 'Super Admin' && (
                  <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-brand-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-sm hover:bg-brand-700 transition text-base w-full md:w-auto justify-center"
                >
                    <UserPlus className="w-5 h-5"/> Add Employee
                </button>
              )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {employees.map(emp => (
                  <div key={emp.id} className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition">
                      <div className="flex justify-between items-start mb-5">
                          <div className="flex items-center gap-4">
                              <div className="w-14 h-14 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xl overflow-hidden border-2 border-white shadow-sm">
                                  {emp.imageUrl ? <img src={emp.imageUrl} className="w-full h-full object-cover"/> : emp.name.charAt(0)}
                              </div>
                              <div>
                                  <h3 className="font-bold text-lg text-gray-900">{emp.name}</h3>
                                  <p className="text-xs text-gray-500">{emp.id}</p>
                              </div>
                          </div>
                          <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                              emp.role === 'Super Admin' ? 'bg-purple-100 text-purple-800' :
                              emp.role === 'Manager' ? 'bg-blue-100 text-blue-800' :
                              'bg-white border text-gray-700'
                          }`}>
                              {emp.role}
                          </span>
                      </div>
                      <div className="space-y-3 text-base text-gray-600 mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center gap-3">
                              <Mail className="w-5 h-5 text-gray-400"/> 
                              <span className="truncate">{emp.email || 'No email'}</span>
                          </div>
                          <div className="flex items-center gap-3">
                              <Briefcase className="w-5 h-5 text-gray-400"/> 
                              <span>{emp.role}</span>
                          </div>
                          <div className="flex items-center gap-3">
                              <CalendarClock className="w-5 h-5 text-gray-400"/> 
                              <span>Status: {emp.status}</span>
                          </div>
                      </div>
                      {currentUser.role === 'Super Admin' && (
                          <div className="mt-6 flex gap-3">
                              <button className="flex-1 py-2 text-sm font-medium border rounded-lg text-gray-600 hover:bg-white">Edit Profile</button>
                              <button className="flex-1 py-2 text-sm font-medium border border-red-200 text-red-600 rounded-lg hover:bg-white">Remove</button>
                          </div>
                      )}
                  </div>
              ))}
          </div>
      </div>
  );

  const renderPerformance = () => (
      <div className="flex-1 p-6 overflow-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Sales & Performance</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Sales by Employees */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-xl flex items-center gap-2">
                        <Users className="w-6 h-6 text-blue-500"/> Sales by Employees
                    </h3>
                    <p className="text-sm text-gray-500">Current Period</p>
                  </div>
                  <div className="overflow-x-auto">
                      <table className="w-full text-base text-left min-w-[400px]">
                          <thead className="text-sm text-gray-500 uppercase bg-white font-bold border-b">
                              <tr>
                                  <th className="px-4 py-3">Name</th>
                                  <th className="px-4 py-3 text-right">Revenue</th>
                                  <th className="px-4 py-3 text-right">Txns</th>
                                  <th className="px-4 py-3 text-right">Sales/Hr</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y">
                              {employeePerformance.map(emp => (
                                  <tr key={emp.id} className="hover:bg-white">
                                      <td className="px-4 py-4 font-bold text-gray-900">{emp.name}</td>
                                      <td className="px-4 py-4 text-right font-bold text-green-600">₱{emp.revenue.toLocaleString()}</td>
                                      <td className="px-4 py-4 text-right">{emp.transactions}</td>
                                      <td className="px-4 py-4 text-right font-medium">
                                          ₱{emp.hours > 0 ? (emp.revenue / emp.hours).toFixed(2) : '0.00'}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>

              {/* Smart Management (Workload) */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                   <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-xl flex items-center gap-2">
                        <BarChart className="w-6 h-6 text-purple-500"/> Smart Management
                    </h3>
                    <div className="text-sm font-medium px-3 py-1 bg-purple-50 text-purple-700 rounded-lg">Workload per Hour</div>
                  </div>
                  <p className="text-base text-gray-500 mb-6">Identify peak hours to manage staff allocation efficiently.</p>
                  <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                          <ReBarChart data={workloadData}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                              <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fontSize: 14, fill: '#6b7280'}} />
                              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 14, fill: '#6b7280'}} />
                              <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                              <Bar dataKey="transactions" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={30} />
                          </ReBarChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          </div>

          <div className="bg-white border border-brand-100 rounded-xl p-5 flex flex-col md:flex-row gap-5 items-start">
              <div className="bg-white p-2.5 rounded-lg shadow-sm border">
                  <TrendingUp className="w-8 h-8 text-brand-600"/>
              </div>
              <div>
                  <h4 className="font-bold text-lg text-brand-900">Performance Insight</h4>
                  <p className="text-base text-brand-800 mt-1">
                      Peak hours are between 12 PM and 2 PM. Consider adding an extra cashier shift during lunch hours to reduce wait times.
                  </p>
              </div>
          </div>
      </div>
  );

  const renderAccessRights = () => (
      <div className="flex-1 p-6 overflow-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Access Rights</h2>
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="p-6 border-b">
                  <h3 className="font-bold text-xl flex items-center gap-2">
                      <Shield className="w-6 h-6 text-gray-600"/> Role Permissions
                  </h3>
                  <p className="text-base text-gray-500 mt-1">Manage access to sensitive information and functions.</p>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-base text-left min-w-[600px]">
                      <thead className="bg-white text-gray-600 font-medium">
                          <tr>
                              <th className="px-6 py-4">Function / Permission</th>
                              <th className="px-6 py-4 text-center">Super Admin</th>
                              <th className="px-6 py-4 text-center">Manager</th>
                              <th className="px-6 py-4 text-center">Cashier</th>
                              <th className="px-6 py-4 text-center">Stock</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y">
                          {permissions.map((perm, idx) => (
                              <tr key={idx} className="hover:bg-white">
                                  <td className="px-6 py-4 font-bold text-gray-900">{perm.task}</td>
                                  <td className="px-6 py-4 text-center">
                                      {perm.admin ? <Check className="w-6 h-6 text-green-500 mx-auto"/> : <X className="w-6 h-6 text-gray-300 mx-auto"/>}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      {perm.manager ? <Check className="w-6 h-6 text-green-500 mx-auto"/> : <X className="w-6 h-6 text-gray-300 mx-auto"/>}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      {perm.cashier ? <Check className="w-6 h-6 text-green-500 mx-auto"/> : <X className="w-6 h-6 text-gray-300 mx-auto"/>}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      {perm.stock ? <Check className="w-6 h-6 text-green-500 mx-auto"/> : <X className="w-6 h-6 text-gray-300 mx-auto"/>}
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
              <div className="p-4 bg-white border-t text-right">
                  <button className="text-brand-600 text-sm font-bold hover:underline">Edit Roles & Permissions</button>
              </div>
          </div>
      </div>
  );

  const renderShifts = () => (
      <div className="flex-1 p-6 overflow-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Shift Management</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="border rounded-xl p-8 bg-white shadow-sm hover:shadow-md transition cursor-pointer group">
                    <div className="flex items-center justify-between mb-5">
                        <div className="p-3 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition">
                            <FileText className="w-8 h-8 text-blue-600"/>
                        </div>
                        <span className="text-sm font-bold bg-white border text-gray-600 px-3 py-1 rounded-full">Mid-Day</span>
                    </div>
                    <h3 className="font-bold text-blue-900 text-2xl mb-2">X-Reading</h3>
                    <p className="text-base text-gray-500 mb-6">Generate a snapshot of the current shift's sales without closing the register.</p>
                    <button className="bg-white text-blue-600 border border-blue-200 w-full py-3 rounded-xl font-bold text-base hover:bg-white transition">Generate Report</button>
                </div>
                <div className="border rounded-xl p-8 bg-white shadow-sm hover:shadow-md transition cursor-pointer group">
                    <div className="flex items-center justify-between mb-5">
                         <div className="p-3 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition">
                            <Lock className="w-8 h-8 text-indigo-600"/>
                        </div>
                        <span className="text-sm font-bold bg-white border text-gray-600 px-3 py-1 rounded-full">End of Day</span>
                    </div>
                    <h3 className="font-bold text-indigo-900 text-2xl mb-2">Z-Reading</h3>
                    <p className="text-base text-gray-500 mb-6">Finalize the shift, reconcile cash, and reset totals for the next day.</p>
                    <button className="bg-indigo-600 text-white w-full py-3 rounded-xl font-bold text-base hover:bg-indigo-700 transition">Close Register</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-8 border">
                <h3 className="font-bold text-xl mb-6 flex items-center gap-2"><AlertCircle className="w-6 h-6 text-gray-400"/> Cash Drawer Reconciliation</h3>
                <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-white border rounded-lg">
                        <span className="text-base font-bold text-gray-700">Opening Cash</span>
                        <span className="font-mono text-lg font-medium">₱200.00</span>
                    </div>
                        <div className="flex justify-between items-center p-4 bg-white border rounded-lg">
                        <span className="text-base font-bold text-gray-700">Cash Sales</span>
                        <span className="font-mono text-lg font-bold text-green-600">+₱450.00</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white border rounded-lg">
                        <span className="text-base font-bold text-gray-700">Expenses/Payouts</span>
                        <span className="font-mono text-lg font-bold text-red-600">-₱25.00</span>
                    </div>
                    <div className="flex justify-between items-center p-4 border-t pt-5">
                        <span className="font-bold text-lg">Expected in Drawer</span>
                        <span className="font-bold text-2xl text-gray-900">₱625.00</span>
                    </div>
                </div>
            </div>
      </div>
  );

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Main Content Area */}
      {currentView === 'time_clock' && renderTimeClock()}
      {currentView === 'employees' && renderEmployees()}
      {currentView === 'performance' && renderPerformance()}
      {currentView === 'access_rights' && renderAccessRights()}
      {currentView === 'shifts' && renderShifts()}

      {/* Add Employee Modal */}
      {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-white w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-xl shadow-xl flex flex-col animate-slide-up overflow-hidden">
                  <div className="p-5 border-b bg-white flex justify-between items-center">
                      <h3 className="font-bold text-xl">Add New Employee</h3>
                      <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                        <X className="w-6 h-6 text-gray-500"/>
                      </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8">
                    <form onSubmit={handleCreateEmployee} className="space-y-5">
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Full Name</label>
                            <input 
                                required
                                type="text" 
                                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base"
                                placeholder="e.g. Jane Doe"
                                value={newEmployeeForm.name}
                                onChange={e => setNewEmployeeForm({...newEmployeeForm, name: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Email Address</label>
                            <input 
                                required
                                type="email" 
                                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base"
                                placeholder="e.g. jane@bigstop.com"
                                value={newEmployeeForm.email}
                                onChange={e => setNewEmployeeForm({...newEmployeeForm, email: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Role</label>
                            <select 
                                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base bg-white"
                                value={newEmployeeForm.role}
                                onChange={e => setNewEmployeeForm({...newEmployeeForm, role: e.target.value})}
                            >
                                <option value="Cashier">Cashier</option>
                                <option value="Manager">Manager</option>
                                <option value="Stock">Stock</option>
                                <option value="Super Admin">Super Admin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-base font-medium text-gray-700 mb-2">Phone Number</label>
                            <input 
                                type="tel" 
                                className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-brand-500 outline-none text-base"
                                placeholder="Optional"
                                value={newEmployeeForm.phone}
                                onChange={e => setNewEmployeeForm({...newEmployeeForm, phone: e.target.value})}
                            />
                        </div>
                        <div className="pt-6 flex gap-4">
                            <button 
                                type="button" 
                                onClick={() => setShowAddModal(false)}
                                className="flex-1 py-3 border rounded-lg text-gray-600 hover:bg-white font-medium text-base"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="flex-1 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-bold shadow-sm text-base"
                            >
                                Create Account
                            </button>
                        </div>
                    </form>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Staff;