import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth, useToast } from '@/app/providers';
import { computeAnalytics } from '@/lib/analytics';
import { ensureSeedData, createRecord, deleteRecord, saveSettings, subscribeCollection, subscribeDocument, updateRecord, checkoutSale } from '@/services/firebase/firestore';
import { firebaseConfigError, isFirebaseConfigured } from '@/services/firebase/client';
import { uploadShopLogo } from '@/services/firebase/storage';

const AppDataContext = createContext(null);

const emptyCollections = {
  categories: [],
  products: [],
  salesOrders: [],
  recharges: [],
  packageCatalog: [],
  packageHistory: [],
  repairs: [],
  moneyTransfers: [],
  expenses: [],
  customers: [],
  suppliers: [],
  users: [],
  settings: null,
};

const collectionMap = {
  categories: 'categories',
  products: 'products',
  salesOrders: 'salesOrders',
  recharges: 'recharges',
  packageCatalog: 'packageCatalog',
  packageHistory: 'packageHistory',
  repairs: 'repairs',
  moneyTransfers: 'moneyTransfers',
  expenses: 'expenses',
  customers: 'customers',
  suppliers: 'suppliers',
  users: 'users',
};

export function AppDataProvider({ children }) {
  const { user, isAuthenticated, authLoading } = useAuth();
  const { pushToast } = useToast();
  const [data, setData] = useState(emptyCollections);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(null);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!isAuthenticated || !user) {
      setData(emptyCollections);
      setDataLoading(false);
      setDataError(null);
      return undefined;
    }

    if (!isFirebaseConfigured) {
      setDataLoading(false);
      setDataError(firebaseConfigError);
      return undefined;
    }

    let mounted = true;
    const readyKeys = new Set([...Object.keys(collectionMap), 'settings']);
    const unsubscribeCallbacks = [];

    const markReady = (key) => {
      readyKeys.delete(key);
      if (mounted && readyKeys.size === 0) {
        setDataLoading(false);
      }
    };

    const start = async () => {
      setDataLoading(true);
      setDataError(null);

      try {
        if (import.meta.env.VITE_FIREBASE_AUTO_SEED === 'true') {
          const seeded = await ensureSeedData(user);

          if (seeded && mounted) {
            pushToast({
              title: 'Firebase seed complete',
              description: 'Default shop data has been added to your Firestore project.',
              tone: 'success',
            });
          }
        }

        Object.entries(collectionMap).forEach(([key, collectionName]) => {
          const unsubscribe = subscribeCollection(
            collectionName,
            (records) => {
              if (!mounted) return;
              setData((current) => ({
                ...current,
                [key]: records,
              }));
              markReady(key);
            },
            (error) => {
              if (!mounted) return;
              setDataError(error.message);
              markReady(key);
            },
          );

          unsubscribeCallbacks.push(unsubscribe);
        });

        const settingsUnsubscribe = subscribeDocument(
          'settings',
          'shop',
          (record) => {
            if (!mounted) return;
            setData((current) => ({
              ...current,
              settings: record,
            }));
            markReady('settings');
          },
          (error) => {
            if (!mounted) return;
            setDataError(error.message);
            markReady('settings');
          },
        );

        unsubscribeCallbacks.push(settingsUnsubscribe);
      } catch (error) {
        if (!mounted) return;
        setDataError(error.message || 'Unable to initialize Firebase data.');
        setDataLoading(false);
      }
    };

    start();

    return () => {
      mounted = false;
      unsubscribeCallbacks.forEach((unsubscribe) => unsubscribe?.());
    };
  }, [authLoading, isAuthenticated, pushToast, user]);

  const analytics = useMemo(
    () =>
      computeAnalytics({
        products: data.products,
        salesOrders: data.salesOrders,
        repairs: data.repairs,
        recharges: data.recharges,
        packageHistory: data.packageHistory,
        moneyTransfers: data.moneyTransfers,
        expenses: data.expenses,
      }),
    [data.expenses, data.moneyTransfers, data.packageHistory, data.products, data.recharges, data.repairs, data.salesOrders],
  );

  const api = useMemo(
    () => ({
      dataLoading,
      dataError,
      categories: data.categories,
      products: data.products,
      salesOrders: data.salesOrders,
      rechargeHistory: data.recharges,
      packageCatalog: data.packageCatalog,
      packageHistory: data.packageHistory,
      repairJobs: data.repairs,
      moneyTransfers: data.moneyTransfers,
      expenses: data.expenses,
      customers: data.customers,
      suppliers: data.suppliers,
      users: data.users,
      settings: data.settings,
      analytics,
      async createItem(collectionName, payload, options) {
        return createRecord(collectionName, payload, options);
      },
      async updateItem(collectionName, id, payload) {
        return updateRecord(collectionName, id, payload);
      },
      async deleteItem(collectionName, id) {
        return deleteRecord(collectionName, id);
      },
      async saveSettings(payload) {
        return saveSettings(payload);
      },
      async uploadLogo(file) {
        return uploadShopLogo(file, user?.uid);
      },
      async checkoutSale(payload) {
        return checkoutSale(payload);
      },
    }),
    [analytics, data.categories, data.customers, data.expenses, data.moneyTransfers, data.packageHistory, data.packageCatalog, data.products, data.recharges, data.repairs, data.salesOrders, data.settings, data.suppliers, data.users, dataError, dataLoading, user?.uid],
  );

  return <AppDataContext.Provider value={api}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }

  return context;
}
