/**
 * Cart Management Hook
 * Custom hook for managing shopping cart state and operations
 */

import { useState } from 'react';
import { Product, CartItem } from '../../shared/types';
import { vfdService } from '../../backend/services/vfdService';
import { playBeep } from '../utils/audioHelpers';

export const useCart = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // ==================== CART OPERATIONS ====================

  /**
   * Add product to cart
   */
  const addToCart = (product: Product) => {
    playBeep();
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 600);

    setCart(prev => {
      vfdService.updateCart(product.name, product.price);

      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  /**
   * Remove product from cart
   */
  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const newCart = prev.filter(item => item.id !== productId);
      const newSubtotal = newCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const newTotal = newSubtotal * 1.1; // with tax
      
      if (newCart.length === 0) {
        vfdService.showWelcomeMessage();
      } else {
        vfdService.showTotal(newTotal);
      }
      return newCart;
    });
  };

  /**
   * Update item quantity in cart
   */
  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
      const updatedCart = prev.map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          if (newQty > 0) {
            vfdService.updateCart(item.name, item.price);
            return { ...item, quantity: newQty };
          }
          return item;
        }
        return item;
      });
      return updatedCart;
    });
  };

  /**
   * Clear entire cart
   */
  const clearCart = () => {
    setCart([]);
    vfdService.showWelcomeMessage();
  };

  return {
    cart,
    justAddedId,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  };
};
