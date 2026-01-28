export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  stock: number;
  image?: string; // URL
  sku: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Employee {
  id: string;
  name: string;
  role: 'Super Admin' | 'Manager' | 'Cashier' | 'Stock';
  status: 'Clocked In' | 'Clocked Out';
  lastClockIn?: string;
  imageUrl?: string;
  email?: string;
  phone?: string;
}

export interface Transaction {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  method: 'Cash' | 'Card' | 'GCash' | 'PayMaya' | 'InstaPay' | 'Mobile';
  cashierId: string;
}

export interface SalesReport {
  date: string;
  revenue: number;
  orders: number;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  POS = 'POS',
  INVENTORY = 'INVENTORY',
  INVENTORY_PURCHASE_ORDERS = 'INVENTORY_PURCHASE_ORDERS',
  INVENTORY_TRANSFERS = 'INVENTORY_TRANSFERS',
  INVENTORY_ADJUSTMENTS = 'INVENTORY_ADJUSTMENTS',
  INVENTORY_PRODUCTION = 'INVENTORY_PRODUCTION',
  INVENTORY_REPORTS = 'INVENTORY_REPORTS',
  STAFF = 'STAFF',
  STAFF_TIME_CLOCK = 'STAFF_TIME_CLOCK',
  STAFF_EMPLOYEES = 'STAFF_EMPLOYEES',
  STAFF_PERFORMANCE = 'STAFF_PERFORMANCE',
  STAFF_ACCESS_RIGHTS = 'STAFF_ACCESS_RIGHTS',
  STAFF_SHIFTS = 'STAFF_SHIFTS',
  ANALYTICS = 'ANALYTICS',
  ANALYTICS_SALES_TREND = 'ANALYTICS_SALES_TREND',
  ANALYTICS_POPULAR_ITEMS = 'ANALYTICS_POPULAR_ITEMS',
  ANALYTICS_SHIFT_REPORTS = 'ANALYTICS_SHIFT_REPORTS',
  ANALYTICS_TRANSACTIONS = 'ANALYTICS_TRANSACTIONS',
  ANALYTICS_TAX_REPORTS = 'ANALYTICS_TAX_REPORTS',
  SETTINGS = 'SETTINGS',
  ONLINE = 'ONLINE'
}

export interface ShiftReport {
  id: string;
  cashierName: string;
  openedAt: string;
  closedAt: string;
  startCash: number;
  endCash: number;
  expectedCash: number;
  variance: number;
  type: 'X-Reading' | 'Z-Reading';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface CompanySettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  taxRate: number;
  currency: string;
  // BIR Compliance Fields
  tradeName: string;
  tin: string;
  vatType: 'VAT REG' | 'NON-VAT';
  serialNumber: string;
  minNumber: string; // Machine Identification Number
  // Footer / Provider Details
  providerName: string;
  providerAddress: string;
  providerTin: string;
  accreditationNo: string;
  accreditationDateIssued: string;
  accreditationValidUntil: string;
  ptuNumber: string;
  ptuDateIssued: string;
  ptuValidUntil: string;
}

export interface CFDSettings {
    enabled: boolean;
    idleMedia: { id: string; type: 'image' | 'video'; url: string; duration: number; title: string }[];
    welcomeMessage: string;
    layout: 'standard' | 'split';
}

export type OrderStatus = 'Pending' | 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';

export interface OnlineOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  timestamp: string;
}