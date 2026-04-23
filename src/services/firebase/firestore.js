import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/services/firebase/client';
import { seedCollections, seedSettings } from '@/data/firebaseSeed';
import { formatTime, getStatusFromStock, isoDateString } from '@/lib/utils';

function sanitizeRecord(record) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== undefined),
  );
}

function mapSnapshot(snapshot) {
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export function subscribeCollection(collectionName, callback, onError) {
  if (!db || !isFirebaseConfigured) {
    callback([]);
    return () => {};
  }

  return onSnapshot(collection(db, collectionName), (snapshot) => {
    callback(mapSnapshot(snapshot));
  }, onError);
}

export function subscribeDocument(collectionName, id, callback, onError) {
  if (!db || !isFirebaseConfigured) {
    callback(null);
    return () => {};
  }

  return onSnapshot(doc(db, collectionName, id), (snapshot) => {
    callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
  }, onError);
}

export async function createRecord(collectionName, payload, options = {}) {
  if (!db || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const reference = options.id ? doc(db, collectionName, options.id) : doc(collection(db, collectionName));

  await setDoc(reference, sanitizeRecord({
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }), { merge: true });

  return reference.id;
}

export async function updateRecord(collectionName, id, payload) {
  if (!db || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  await setDoc(doc(db, collectionName, id), sanitizeRecord({
    ...payload,
    updatedAt: serverTimestamp(),
  }), { merge: true });

  return id;
}

export async function deleteRecord(collectionName, id) {
  if (!db || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  await deleteDoc(doc(db, collectionName, id));
}

export async function saveSettings(payload) {
  return updateRecord('settings', 'shop', payload);
}

export async function ensureSeedData(currentUser) {
  if (!db || !isFirebaseConfigured) return false;

  const bootstrapRef = doc(db, 'system', 'bootstrap');
  const bootstrapSnapshot = await getDoc(bootstrapRef);

  if (bootstrapSnapshot.exists()) {
    return false;
  }

  const batch = writeBatch(db);

  Object.entries(seedCollections).forEach(([collectionName, records]) => {
    records.forEach((record) => {
      const isCurrentAuthUser =
        collectionName === 'users' &&
        currentUser?.email &&
        record.email &&
        currentUser.email.toLowerCase() === record.email.toLowerCase();

      const reference = isCurrentAuthUser
        ? doc(db, collectionName, currentUser.uid)
        : doc(db, collectionName, record.id);

      batch.set(reference, sanitizeRecord({
        ...record,
        authUid: isCurrentAuthUser ? currentUser.uid : record.authUid,
        isAuthUser: isCurrentAuthUser ? true : Boolean(record.isAuthUser),
        updatedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      }), { merge: true });
    });
  });

  batch.set(doc(db, 'settings', 'shop'), sanitizeRecord({
    ...seedSettings,
    updatedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  }), { merge: true });

  batch.set(bootstrapRef, {
    seededAt: serverTimestamp(),
    seededBy: currentUser?.uid || 'unknown',
    version: 1,
  });

  await batch.commit();
  return true;
}

export async function checkoutSale({
  cartItems,
  customerName,
  customerMobile,
  paymentMethod,
  discount,
}) {
  if (!db || !isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }

  const batch = writeBatch(db);
  const saleRef = doc(collection(db, 'salesOrders'));
  const safeCustomer = customerName?.trim() || 'Walk-in Customer';
  const safeMobile = customerMobile?.trim() || '';
  const subtotal = cartItems.reduce((sum, item) => sum + item.salePrice * item.quantity, 0);
  const safeDiscount = Number(discount) || 0;
  const total = Math.max(0, subtotal - safeDiscount);
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const date = isoDateString(new Date());

  batch.set(saleRef, {
    customer: safeCustomer,
    mobile: safeMobile,
    items: totalItems,
    lineItems: cartItems.map((item) => ({
      productId: item.id,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      purchasePrice: Number(item.purchasePrice || 0),
      salePrice: Number(item.salePrice || 0),
    })),
    subtotal,
    discount: safeDiscount,
    amount: total,
    status: 'Paid',
    paymentMethod,
    type: 'POS',
    time: formatTime(new Date()),
    date,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  cartItems.forEach((item) => {
    const nextStock = Math.max(0, Number(item.stock || 0) - item.quantity);
    batch.set(doc(db, 'products', item.id), {
      stock: nextStock,
      status: getStatusFromStock(nextStock),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  });

  if (safeMobile) {
    const customerQuery = query(
      collection(db, 'customers'),
      where('mobile', '==', safeMobile),
      limit(1),
    );
    const customerSnapshot = await getDocs(customerQuery);

    if (customerSnapshot.empty) {
      const customerRef = doc(collection(db, 'customers'));
      batch.set(customerRef, {
        name: safeCustomer,
        mobile: safeMobile,
        visits: 1,
        totalSpent: total,
        purchases: `${totalItems} items across 1 POS order`,
        repairs: 'No repair history',
        lastVisit: date,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = customerSnapshot.docs[0];
      const data = existing.data();
      const nextVisits = Number(data.visits || 0) + 1;

      batch.set(existing.ref, {
        name: safeCustomer || data.name,
        visits: nextVisits,
        totalSpent: Number(data.totalSpent || 0) + total,
        purchases: `${nextVisits} POS orders`,
        lastVisit: date,
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
  }

  await batch.commit();
  return saleRef.id;
}
