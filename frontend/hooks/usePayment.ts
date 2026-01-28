/**
 * Payment Processing Hook
 * Custom hook for managing payment flow and transactions
 */

import { useState } from 'react';
import { CartItem } from '../../shared/types';
import { vfdService } from '../../backend/services/vfdService';
import { generateTransactionId, calculateChange } from '../utils/posHelpers';

type PaymentMethod = 'Cash' | 'Card' | 'GCash' | 'PayMaya' | 'InstaPay' | 'Mobile';

interface TransactionData {
  id: string;
  date: string;
  total: number;
  amountPaid: number;
  changeDue: number;
  method: string;
}

export const usePayment = () => {
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // ==================== PAYMENT OPERATIONS ====================

  /**
   * Process payment transaction
   */
  const handlePayment = async (
    method: PaymentMethod,
    total: number,
    cart: CartItem[],
    onProcessTransaction: (items: CartItem[], total: number, method: PaymentMethod) => void,
    onSuccess: (transaction: TransactionData) => void,
    amountPaid?: number
  ) => {
    setProcessingPayment(true);
    setSelectedPaymentMethod(method);

    await vfdService.showTotal(total);
    
    // Simulate processing time (longer for e-wallets)
    const processingTime = ['GCash', 'PayMaya', 'InstaPay'].includes(method) ? 2000 : 1500;
    
    setTimeout(async () => {
      setPaymentSuccess(true);
      
      const paidAmount = amountPaid || total;
      const change = calculateChange(paidAmount, total);
      
      const transactionData: TransactionData = {
        id: generateTransactionId(),
        date: new Date().toISOString(),
        total: total,
        amountPaid: paidAmount,
        changeDue: change,
        method: method
      };
      
      onProcessTransaction(cart, total, method);
      await vfdService.showChange(change);
      
      setTimeout(() => {
        vfdService.showWelcomeMessage();
        resetPaymentState();
        onSuccess(transactionData);
      }, 1500);
    }, processingTime);
  };

  /**
   * Reset payment state
   */
  const resetPaymentState = () => {
    setProcessingPayment(false);
    setSelectedPaymentMethod(null);
    setPaymentSuccess(false);
    setShowPaymentModal(false);
  };

  /**
   * Open payment modal
   */
  const openPaymentModal = () => {
    setShowPaymentModal(true);
  };

  /**
   * Close payment modal
   */
  const closePaymentModal = () => {
    if (!processingPayment) {
      setShowPaymentModal(false);
    }
  };

  return {
    processingPayment,
    selectedPaymentMethod,
    paymentSuccess,
    showPaymentModal,
    handlePayment,
    resetPaymentState,
    openPaymentModal,
    closePaymentModal
  };
};
