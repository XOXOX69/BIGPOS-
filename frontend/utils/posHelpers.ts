/**
 * POS Terminal Helper Functions
 * Utilities for cart calculations and product filtering
 */

import { Product, CartItem } from '../../shared/types';

// ==================== CALCULATION HELPERS ====================

/**
 * Calculate cart subtotal
 */
export const calculateSubtotal = (cart: CartItem[]): number => {
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
};

/**
 * Calculate tax amount
 */
export const calculateTax = (subtotal: number, taxRate: number = 0.1): number => {
  return subtotal * taxRate;
};

/**
 * Calculate total amount including tax
 */
export const calculateTotal = (subtotal: number, tax: number): number => {
  return subtotal + tax;
};

/**
 * Calculate total item count in cart
 */
export const calculateTotalItems = (cart: CartItem[]): number => {
  return cart.reduce((acc, item) => acc + item.quantity, 0);
};

// ==================== PRODUCT FILTERING ====================

/**
 * Filter products by search term and category
 */
export const filterProducts = (
  products: Product[],
  searchTerm: string,
  categoryFilter: string
): Product[] => {
  return products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
};

/**
 * Extract unique categories from products
 */
export const extractCategories = (products: Product[]): string[] => {
  return ['All', ...Array.from(new Set(products.map(p => p.category)))];
};

// ==================== TRANSACTION HELPERS ====================

/**
 * Generate transaction ID
 */
export const generateTransactionId = (): string => {
  return 'TXN-' + Date.now().toString().slice(-8);
};

/**
 * Calculate change amount
 */
export const calculateChange = (amountPaid: number, total: number): number => {
  return Math.max(0, amountPaid - total);
};
