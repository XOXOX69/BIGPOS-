import React from 'react';
import { CheckCircle, Mail, Printer, ShoppingCart, Calendar, Hash, CreditCard } from 'lucide-react';

interface ReceiptSuccessProps {
  transactionId: string;
  date: string;
  totalAmount: number;
  amountPaid: number;
  changeDue: number;
  paymentMethod: string;
  onEmailReceipt: () => void;
  onPrint: () => void;
  onStartNewSale: () => void;
}

const ReceiptSuccess: React.FC<ReceiptSuccessProps> = ({
  transactionId,
  date,
  totalAmount,
  amountPaid,
  changeDue,
  paymentMethod,
  onEmailReceipt,
  onPrint,
  onStartNewSale
}) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-lg space-y-6 animate-fade-in">
        
        {/* Success Icon & Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle className="w-12 h-12 text-white" strokeWidth={2.5} />
            </div>
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment Successful</h1>
            <p className="text-gray-500 mt-2">Transaction completed successfully</p>
          </div>
        </div>

        {/* Change Due - Prominent Display */}
        {changeDue > 0 && (
          <div className="bg-white border-2 border-green-500 rounded-2xl p-8 text-center shadow-sm">
            <p className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-2">
              Change Due
            </p>
            <p className="text-7xl font-black text-green-600">
              ₱{changeDue.toFixed(2)}
            </p>
          </div>
        )}

        {/* Transaction Summary Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border space-y-4">
          <h2 className="text-lg font-bold text-gray-900 border-b pb-3">
            Transaction Details
          </h2>
          
          <div className="space-y-3">
            {/* Date */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Date & Time</span>
              </div>
              <span className="font-bold text-gray-900 text-sm">
                {new Date(date).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>

            {/* Order Number */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3 text-gray-600">
                <Hash className="w-5 h-5" />
                <span className="font-medium">Order Number</span>
              </div>
              <span className="font-bold text-gray-900 font-mono text-sm">
                #{transactionId}
              </span>
            </div>

            {/* Payment Method */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3 text-gray-600">
                <CreditCard className="w-5 h-5" />
                <span className="font-medium">Payment Method</span>
              </div>
              <span className="font-bold text-gray-900">
                {paymentMethod}
              </span>
            </div>

            {/* Divider */}
            <div className="border-t pt-3 mt-3 space-y-2">
              {/* Amount Paid */}
              {changeDue > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 font-medium">Amount Paid</span>
                  <span className="font-bold text-gray-900">
                    ₱{amountPaid.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Total Amount */}
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span className="text-lg font-bold text-gray-900">Total Amount</span>
                <span className="text-2xl font-black text-gray-900">
                  ₱{totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {/* Email & Print Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onEmailReceipt}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 hover:border-gray-400 transition-all active:scale-95"
            >
              <Mail className="w-5 h-5" />
              <span>Email</span>
            </button>
            
            <button
              onClick={onPrint}
              className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-50 hover:border-gray-400 transition-all active:scale-95"
            >
              <Printer className="w-5 h-5" />
              <span>Print</span>
            </button>
          </div>

          {/* Start New Sale Button */}
          <button
            onClick={onStartNewSale}
            className="w-full flex items-center justify-center gap-3 px-6 py-5 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 shadow-lg hover:shadow-xl transition-all active:scale-95"
          >
            <ShoppingCart className="w-6 h-6" />
            <span>Start New Sale</span>
          </button>
        </div>

        {/* Footer Note */}
        <p className="text-center text-sm text-gray-500 pt-4">
          Thank you for your business!
        </p>
      </div>
    </div>
  );
};

export default ReceiptSuccess;
