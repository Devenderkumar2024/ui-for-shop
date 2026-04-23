import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import {
  categories,
  customers,
  expenses,
  lowStockItems,
  moneyTransfers,
  packageCatalog,
  packageHistory,
  products,
  rechargeHistory,
  repairJobs,
  salesOrders,
  settingsDefaults,
  suppliers,
  users,
} from '../src/data/mockData.js';

const lowStockMap = new Map(lowStockItems.map((item) => [item.name, item]));

const seedUsers = users.map((user, index) => ({
  ...user,
  email: index === 0 ? 'admin@mobileshop.local' : user.email,
  authUid: null,
  isAuthUser: false,
}));

const seedProducts = products.map((product) => {
  const lowStockMeta = lowStockMap.get(product.name);

  return {
    ...product,
    reorderLevel: lowStockMeta?.reorderLevel ?? (product.category === 'Smartphones' ? 3 : 10),
    supplier: lowStockMeta?.supplier ?? 'General Supplier',
  };
});

const seedCollections = {
  categories,
  products: seedProducts,
  salesOrders,
  recharges: rechargeHistory,
  packageCatalog,
  packageHistory,
  repairs: repairJobs,
  moneyTransfers,
  expenses,
  customers,
  suppliers,
  users: seedUsers,
};

const seedSettings = {
  id: 'shop',
  ...settingsDefaults,
  logoName: 'shop-logo.png',
  logoUrl: '',
  compactSidebar: false,
};

async function main() {
  if (!process.env.FIREBASE_PROJECT_ID && !process.env.GCLOUD_PROJECT) {
    console.warn(
      'FIREBASE_PROJECT_ID is not set. If application default credentials do not contain a project, set it before seeding.',
    );
  }

  const app =
    getApps()[0] ||
    initializeApp({
      credential: applicationDefault(),
      projectId: process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT,
    });

  const db = getFirestore(app);
  const batch = db.batch();

  Object.entries(seedCollections).forEach(([collectionName, records]) => {
    records.forEach((record) => {
      const reference = db.collection(collectionName).doc(record.id);
      batch.set(
        reference,
        {
          ...record,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );
    });
  });

  batch.set(
    db.collection('settings').doc('shop'),
    {
      ...seedSettings,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  batch.set(
    db.collection('system').doc('bootstrap'),
    {
      seededAt: FieldValue.serverTimestamp(),
      seededBy: 'seed-script',
      version: 1,
    },
    { merge: true },
  );

  await batch.commit();
  console.log('Firestore seed completed successfully.');
}

main().catch((error) => {
  console.error('Firestore seed failed.');
  console.error(error);
  process.exitCode = 1;
});
