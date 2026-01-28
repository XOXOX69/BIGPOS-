import { Product, Employee, Transaction, SalesReport } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Signature Burger', price: 12.50, category: 'Food', stock: 150, sku: 'BUR-001', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop' },
  { id: '2', name: 'Cheese Fries', price: 5.00, category: 'Food', stock: 200, sku: 'FRI-001', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=400&fit=crop' },
  { id: '3', name: 'Vanilla Shake', price: 6.00, category: 'Drink', stock: 80, sku: 'SHK-001', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400&h=400&fit=crop' },
  { id: '4', name: 'Cola Zero', price: 2.50, category: 'Drink', stock: 500, sku: 'DRK-001', image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=400&fit=crop' },
  { id: '5', name: 'Chicken Wrap', price: 9.00, category: 'Food', stock: 120, sku: 'WRP-001', image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=400&fit=crop' },
  { id: '6', name: 'Espresso', price: 3.00, category: 'Drink', stock: 300, sku: 'COF-001', image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=400&fit=crop' },
  { id: '7', name: 'Caesar Salad', price: 8.50, category: 'Food', stock: 60, sku: 'SLD-001', image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&h=400&fit=crop' },
  { id: '8', name: 'Iced Tea', price: 3.50, category: 'Drink', stock: 150, sku: 'TEA-001', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'ADMIN-001',
    name: 'Super Admin',
    role: 'Super Admin',
    status: 'Clocked Out',
    email: 'admin@bigstop.com',
    phone: '+1 (555) 000-0000',
    imageUrl: 'https://ui-avatars.com/api/?name=Super+Admin&background=000&color=fff',
    username: 'admin',
    pin: '1234'
  },
  { 
    id: 'E1', 
    name: 'Sarah Connor', 
    role: 'Super Admin', 
    status: 'Clocked In', 
    lastClockIn: new Date().toISOString(),
    email: 'sarah.connor@bigstop.com',
    phone: '+1 (555) 123-8821',
    username: 'sarah.connor',
    pin: '1234'
  },
  { 
    id: 'MGR-001', 
    name: 'Emma Wilson', 
    role: 'Manager', 
    status: 'Clocked In',
    lastClockIn: new Date().toISOString(),
    email: 'emma.wilson@bigstop.com',
    phone: '+1 (555) 234-5678',
    username: 'emma.wilson',
    pin: '1234'
  },
  { 
    id: 'E2', 
    name: 'John Doe', 
    role: 'Cashier', 
    status: 'Clocked Out',
    email: 'john.doe@bigstop.com',
    phone: '+1 (555) 987-6543',
    username: 'john.doe',
    pin: '1234'
  },
  { 
    id: 'CASH-001', 
    name: 'Lisa Martinez', 
    role: 'Cashier', 
    status: 'Clocked In',
    lastClockIn: new Date().toISOString(),
    email: 'lisa.martinez@bigstop.com',
    phone: '+1 (555) 345-6789',
    username: 'lisa.martinez',
    pin: '1234'
  },
  { 
    id: 'E3', 
    name: 'Mike Smith', 
    role: 'Stock', 
    status: 'Clocked In', 
    lastClockIn: new Date(Date.now() - 3600000).toISOString(),
    email: 'mike.smith@bigstop.com',
    phone: '+1 (555) 456-7890',
    username: 'mike.smith',
    pin: '1234'
  },
  { 
    id: 'DEMO-001', 
    name: 'Demo User', 
    role: 'Cashier', 
    status: 'Clocked Out',
    email: 'demo@bigstop.com',
    phone: '+1 (555) 111-2222',
    username: 'demo',
    pin: '1234'
  },
];

export const MOCK_SALES_DATA: SalesReport[] = Array.from({ length: 7 }).map((_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (6 - i));
  return {
    date: date.toLocaleDateString('en-US', { weekday: 'short' }),
    revenue: Math.floor(Math.random() * 500) + 1000,
    orders: Math.floor(Math.random() * 50) + 20,
  };
});

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'T1001', date: new Date().toISOString(), items: [], total: 25.50, method: 'Card', cashierId: 'E2' },
  { id: 'T1002', date: new Date(Date.now() - 1000000).toISOString(), items: [], total: 12.00, method: 'Cash', cashierId: 'E2' },
  { id: 'T1003', date: new Date(Date.now() - 3000000).toISOString(), items: [], total: 45.00, method: 'Mobile', cashierId: 'E2' },
];