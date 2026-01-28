# Frontend Code Organization Guide

This document explains how the POS Terminal code is organized for easy maintenance and scalability.

## 📁 Folder Structure

```
frontend/
├── components/          # React UI Components
│   ├── PosTerminal.tsx     # Main POS interface (refactored)
│   ├── Dashboard.tsx
│   ├── Analytics.tsx
│   └── ...
│
├── hooks/              # Custom React Hooks (Reusable Logic)
│   ├── useCart.ts          # Shopping cart management
│   ├── usePayment.ts       # Payment processing logic
│   └── useVFDConnection.ts # Customer display connection
│
├── utils/              # Utility Functions (Pure Functions)
│   ├── posHelpers.ts       # POS calculations & filtering
│   └── audioHelpers.ts     # Sound effects
│
└── App.tsx             # Main application component
```

---

## 🎯 Organization Principles

### 1. **Custom Hooks** (`/hooks`)
**Purpose:** Extract stateful logic and side effects from components

**Files:**
- `useCart.ts` - Cart state and operations
- `usePayment.ts` - Payment processing workflow
- `useVFDConnection.ts` - Customer display hardware

**When to use:**
- When logic involves useState, useEffect
- When logic can be reused across components
- To separate concerns from UI

### 2. **Utility Functions** (`/utils`)
**Purpose:** Pure functions for calculations and transformations

**Files:**
- `posHelpers.ts` - Calculations, filtering, formatting
- `audioHelpers.ts` - Sound effects

**When to use:**
- For pure functions (no side effects)
- Mathematical calculations
- Data transformations
- Reusable logic without state

### 3. **Components** (`/components`)
**Purpose:** UI rendering and user interactions

**Focus on:**
- JSX/UI structure
- Event handlers (calling hooks/utils)
- Minimal business logic

---

## 🔍 How to Locate Functions

### **Cart Operations**
📂 **File:** `frontend/hooks/useCart.ts`

Functions:
- `addToCart()` - Add product to cart
- `removeFromCart()` - Remove item from cart
- `updateQuantity()` - Change item quantity
- `clearCart()` - Empty the cart

### **Payment Processing**
📂 **File:** `frontend/hooks/usePayment.ts`

Functions:
- `handlePayment()` - Process transaction
- `openPaymentModal()` - Show payment UI
- `closePaymentModal()` - Hide payment UI
- `resetPaymentState()` - Reset after payment

### **Calculations**
📂 **File:** `frontend/utils/posHelpers.ts`

Functions:
- `calculateSubtotal()` - Sum cart items
- `calculateTax()` - Calculate tax amount
- `calculateTotal()` - Total with tax
- `calculateTotalItems()` - Count items
- `filterProducts()` - Search & filter
- `extractCategories()` - Get unique categories
- `generateTransactionId()` - Create transaction ID
- `calculateChange()` - Calculate change due

### **Audio Effects**
📂 **File:** `frontend/utils/audioHelpers.ts`

Functions:
- `playBeep()` - Item added sound
- `playSuccessSound()` - Success sound
- `playErrorSound()` - Error sound

### **Customer Display**
📂 **File:** `frontend/hooks/useVFDConnection.ts`

Functions:
- `toggleDisplayConnection()` - Connect/disconnect
- `connect()` - Connect to display
- `disconnect()` - Disconnect from display

---

## 📝 Usage Examples

### Using Cart Hook
```typescript
import { useCart } from '../hooks/useCart';

const MyComponent = () => {
  const { cart, addToCart, removeFromCart, clearCart } = useCart();
  
  return (
    <button onClick={() => addToCart(product)}>
      Add to Cart
    </button>
  );
};
```

### Using Utility Functions
```typescript
import { calculateSubtotal, calculateTax } from '../utils/posHelpers';

const subtotal = calculateSubtotal(cart);
const tax = calculateTax(subtotal);
```

### Using Payment Hook
```typescript
import { usePayment } from '../hooks/usePayment';

const { handlePayment, openPaymentModal } = usePayment();

// Process payment
await handlePayment('Cash', total, cart, onComplete);
```

---

## 🎨 Benefits of This Organization

1. **Easy to Find** - Functions grouped by purpose
2. **Reusable** - Hooks and utils can be used anywhere
3. **Testable** - Pure functions easy to test
4. **Maintainable** - Clear separation of concerns
5. **Scalable** - Easy to add new features

---

## 🔧 Adding New Functionality

### Adding a New Calculation
1. Go to `frontend/utils/posHelpers.ts`
2. Add your function with comments
3. Export it
4. Import in your component

### Adding New State Logic
1. Create new file in `frontend/hooks/`
2. Use `useState`, `useEffect` as needed
3. Return state and functions
4. Import and use in component

### Adding New Component
1. Create file in `frontend/components/`
2. Import needed hooks and utils
3. Focus on UI rendering
4. Keep logic minimal

---

## 📚 Quick Reference

| Need to... | Look in... |
|-----------|-----------|
| Modify cart logic | `hooks/useCart.ts` |
| Change payment flow | `hooks/usePayment.ts` |
| Update calculations | `utils/posHelpers.ts` |
| Add/modify sounds | `utils/audioHelpers.ts` |
| Display connection | `hooks/useVFDConnection.ts` |
| Change UI | `components/PosTerminal.tsx` |

---

## 🚀 Best Practices

1. **Keep components clean** - Use hooks and utils
2. **Comment your code** - Explain complex logic
3. **Group related functions** - Same file = same purpose
4. **Use descriptive names** - Function names explain what they do
5. **Separate concerns** - UI ≠ Logic ≠ Utilities

---

**Last Updated:** January 28, 2026
