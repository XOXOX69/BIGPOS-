import firebase from 'firebase/compat/app';
import { 
  getFirestore, collection, addDoc, updateDoc, doc, 
  onSnapshot, query, orderBy, writeBatch, getDocs, setDoc 
} from 'firebase/firestore';
import { INITIAL_PRODUCTS, INITIAL_EMPLOYEES } from '../shared/constants';
import { Product, Employee, SalesReport, CartItem, OnlineOrder, OrderStatus } from '../shared/types';

// REPLACE WITH YOUR FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Check if config is set up
const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

let db: any = null;

if (isConfigured) {
  try {
    const app = firebase.initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log("Backend: Database initialized successfully");
  } catch (error) {
    console.error("Backend: Database initialization failed:", error);
  }
} else {
    console.warn("Backend: Firebase not configured. Using local mock data.");
}

// --- Data Seeding ---
export const seedDatabase = async () => {
    if (!db) return;

    try {
        const productsRef = collection(db, 'products');
        const productsSnap = await getDocs(productsRef);
        
        if (productsSnap.empty) {
            console.log("Backend: Seeding Products...");
            const batch = writeBatch(db);
            INITIAL_PRODUCTS.forEach(p => {
                const docRef = doc(productsRef, p.id);
                batch.set(docRef, p);
            });
            await batch.commit();
        }

        const employeesRef = collection(db, 'employees');
        const empSnap = await getDocs(employeesRef);
        if (empSnap.empty) {
            console.log("Backend: Seeding Employees...");
            const batch = writeBatch(db);
            INITIAL_EMPLOYEES.forEach(e => {
                const docRef = doc(employeesRef, e.id);
                batch.set(docRef, e);
            });
            await batch.commit();
        }

    } catch (e) {
        console.error("Backend: Error seeding database:", e);
    }
};

// --- Subscriptions (Real-time) ---

export const subscribeProducts = (callback: (products: Product[]) => void) => {
    if (!db) {
        callback(INITIAL_PRODUCTS);
        return () => {};
    }
    
    seedDatabase(); 

    return onSnapshot(collection(db, 'products'), (snapshot) => {
        const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        callback(products);
    });
};

export const subscribeEmployees = (callback: (employees: Employee[]) => void) => {
    if (!db) {
        callback(INITIAL_EMPLOYEES);
        return () => {};
    }
    return onSnapshot(collection(db, 'employees'), (snapshot) => {
        const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Employee));
        callback(employees);
    });
};

export const subscribeOrders = (callback: (orders: OnlineOrder[]) => void) => {
    if (!db) {
        callback([]); 
        return () => {};
    }
    return onSnapshot(collection(db, 'online_orders'), (snapshot) => {
        const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as OnlineOrder));
        callback(orders);
    });
};

// --- Actions ---

export const startShift = async (employeeId: string, startCash: number) => {
    if (!db) return;
    try {
        await addDoc(collection(db, 'shifts'), {
            employeeId,
            startCash,
            openedAt: new Date().toISOString(),
            status: 'Open',
            type: 'Shift Start'
        });
    } catch (e) {
        console.error("Backend: Start shift failed:", e);
    }
};

export const endShift = async (employeeId: string, endCash: number) => {
    if (!db) return;
    try {
        await addDoc(collection(db, 'shifts'), {
            employeeId,
            endCash,
            closedAt: new Date().toISOString(),
            status: 'Closed',
            type: 'Shift End'
        });
    } catch (e) {
        console.error("Backend: End shift failed:", e);
    }
};

export const addTransaction = async (transaction: any, items: CartItem[]) => {
    if (!db) return;
    try {
        await addDoc(collection(db, 'transactions'), transaction);
    } catch (e) {
        console.error("Backend: Transaction failed:", e);
    }
};

export const updateProduct = async (product: Product) => {
    if (!db) return;
    try {
        const productRef = doc(db, 'products', product.id);
        await updateDoc(productRef, { ...product });
    } catch (e) {
        console.error("Backend: Update product failed:", e);
    }
};

export const addProduct = async (product: Product) => {
    if (!db) return;
    try {
        if (product.id) {
            await setDoc(doc(db, 'products', product.id), product);
        } else {
            await addDoc(collection(db, 'products'), product);
        }
    } catch (e) {
        console.error("Backend: Add product failed:", e);
    }
};

export const updateEmployee = async (employee: Employee) => {
    if (!db) return;
    try {
        const empRef = doc(db, 'employees', employee.id);
        await updateDoc(empRef, { ...employee });
    } catch (e) {
        console.error("Backend: Update employee failed:", e);
    }
};

export const addEmployee = async (employee: Employee) => {
    if (!db) return;
    try {
        await setDoc(doc(db, 'employees', employee.id), employee);
    } catch (e) {
        console.error("Backend: Add employee failed:", e);
    }
};

export const createOnlineOrder = async (order: OnlineOrder) => {
    if (!db) return;
    try {
        await setDoc(doc(db, 'online_orders', order.id), order);
    } catch (e) {
        console.error("Backend: Create online order failed:", e);
    }
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!db) return;
    try {
        const orderRef = doc(db, 'online_orders', orderId);
        await updateDoc(orderRef, { status });
    } catch (e) {
        console.error("Backend: Update order status failed:", e);
    }
};