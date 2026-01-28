import React, { useState } from 'react';
import { DollarSign, ArrowRight, LogOut } from 'lucide-react';
import { Employee } from '../../shared/types';

interface EndShiftModalProps {
  currentUser: Employee;
  onConfirm: (amount: number) => void;
  onCancel: () => void;
}

const EndShiftModal: React.FC<EndShiftModalProps> = ({ currentUser, onConfirm, onCancel }) => {
  const [amount, setAmount] = useState<string>('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    
    if (isNaN(val) || val < 0) {
      setError('Please enter a valid amount.');
      return;
    }
    
    onConfirm(val);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 z-[100]">
      <div className="bg-white w-full h-full md:h-auto md:max-w-lg md:rounded-2xl shadow-2xl overflow-hidden animate-scale-in flex flex-col">
        
        {/* Header */}
        <div className="bg-brand-600 p-8 text-white text-center relative flex-shrink-0">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <LogOut className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold">Close Register</h2>
          <p className="text-brand-100 text-base mt-2">End Shift for {currentUser.name}</p>
        </div>

        <div className="p-8 flex-1 overflow-y-auto">
            <p className="text-gray-600 text-center mb-8 text-base">
                Please count the cash in the drawer and enter the closing amount to end your shift.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-base font-bold text-gray-700 mb-3">Closing Cash Amount</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span className="text-gray-400 text-2xl font-bold">₱</span>
                        </div>
                        <input
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={(e) => {
                                setAmount(e.target.value);
                                setError('');
                            }}
                            className="block w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl text-gray-900 text-2xl font-bold focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                            placeholder="0.00"
                            autoFocus
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm mt-2 ml-1 animate-pulse">{error}</p>}
                </div>

                <div className="space-y-4">
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center py-4 px-6 bg-brand-600 hover:bg-brand-700 text-white font-bold text-lg rounded-xl shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                        Close Shift & Sign Out <ArrowRight className="ml-2 w-6 h-6" />
                    </button>
                    
                    <button
                        type="button"
                        onClick={onCancel}
                        className="w-full py-3 text-gray-500 text-base font-medium hover:text-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
        
        <div className="bg-white p-4 border-t text-center text-sm text-gray-400 flex-shrink-0">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>
    </div>
  );
};

export default EndShiftModal;