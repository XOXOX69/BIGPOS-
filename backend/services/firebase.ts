import firebase from 'firebase/compat/app';
import { 
  getFirestore, collection, addDoc, updateDoc, doc, 
  onSnapshot, query, orderBy, writeBatch, getDocs, setDoc 
} from 'firebase/firestore';
import { INITIAL_PRODUCTS, INITIAL_EMPLOYEES } from '../../shared/constants';
import { Product, Employee, SalesReport, CartItem, OnlineOrder, OrderStatus } from '../../shared/types';

// REPLACE WITH YOUR FIREBASE CONFIGURATION
// You can find this in your Firebase Console -> Project Settings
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
    console.log("Firebase initialized successfully");
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
    console.warn("Firebase not configured. Using local mock data. Update services/firebase.ts to connect to backend.");
}

// --- Data Seeding ---
// If the database is empty, this populates it with the constants.ts data
export const seedDatabase = async () => {
    if (!db) return;

    try {
        const productsRef = collection(db, 'products');
        const productsSnap = await getDocs(productsRef);
        
        if (productsSnap.empty) {
            console.log("Seeding Products...");
            const batch = writeBatch(db);
            INITIAL_PRODUCTS.forEach(p => {
                const docRef = doc(productsRef, p.id); // Use specific ID
                batch.set(docRef, p);
            });
            await batch.commit();
        }

        const employeesRef = collection(db, 'employees');
        const empSnap = await getDocs(employeesRef);
        if (empSnap.empty) {
            console.log("Seeding Employees...");
            const batch = writeBatch(db);
            INITIAL_EMPLOYEES.forEach(e => {
                const docRef = doc(employeesRef, e.id);
                batch.set(docRef, e);
            });
            await batch.commit();
        }

    } catch (e) {
        console.error("Error seeding database:", e);
    }
};

// --- Subscriptions (Real-time) ---

export const subscribeProducts = (callback: (products: Product[]) => void) => {
    if (!db) {
        callback(INITIAL_PRODUCTS); // Fallback
        return () => {};
    }
    
    // Seed on first load if empty, but we return a listener immediately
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

export const subscribeSales = (callback: (sales: SalesReport[]) => void) => {
    // Sales reports are usually aggregates. For now, we'll just mock this subscription 
    // or rely on the local calculation in App.tsx for simplicity, 
    // as aggregating daily sales from transactions in real-time requires cloud functions.
    if (!db) return () => {};
    // Placeholder for future implementation
    return () => {};
};


// --- Actions ---

export const addTransaction = async (transaction: any, items: CartItem[]) => {
    if (!db) return;

    try {
        // 1. Save Transaction Record
        await addDoc(collection(db, 'transactions'), transaction);

        // 2. Update Inventory
        const batch = writeBatch(db);
        items.forEach(item => {
            // Note: For this specific app structure, the App.tsx calculates the new stock state
            // and calls updateProduct. We can rely on that or do it here.
            // To keep it simple and consistent with the App component logic:
            // We will let App.tsx call updateProduct individually or we handle it there.
        });
        
    } catch (e) {
        console.error("Transaction failed:", e);
    }
};

export const updateProduct = async (product: Product) => {
    if (!db) return;
    try {
        const productRef = doc(db, 'products', product.id);
        await updateDoc(productRef, { ...product });
    } catch (e) {
        console.error("Update product failed:", e);
    }
};

export const addProduct = async (product: Product) => {
    if (!db) return;
    try {
        // We use setDoc to ensure we control the ID or addDoc for auto-ID
        if (product.id) {
            await setDoc(doc(db, 'products', product.id), product);
        } else {
            await addDoc(collection(db, 'products'), product);
        }
    } catch (e) {
        console.error("Add product failed:", e);
    }
};

export const updateEmployee = async (employee: Employee) => {
    if (!db) return;
    try {
        const empRef = doc(db, 'employees', employee.id);
        await updateDoc(empRef, { ...employee });
    } catch (e) {
        console.error("Update employee failed:", e);
    }
};

export const addEmployee = async (employee: Employee) => {
    if (!db) return;
    try {
        await setDoc(doc(db, 'employees', employee.id), employee);
    } catch (e) {
        console.error("Add employee failed:", e);
    }
};

export const createOnlineOrder = async (order: OnlineOrder) => {
    if (!db) return;
    try {
        await setDoc(doc(db, 'online_orders', order.id), order);
    } catch (e) {
        console.error("Create online order failed:", e);
    }
};

export const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!db) return;
    try {
        const orderRef = doc(db, 'online_orders', orderId);
        await updateDoc(orderRef, { status });
    } catch (e) {
        console.error("Update order status failed:", e);
    }
};