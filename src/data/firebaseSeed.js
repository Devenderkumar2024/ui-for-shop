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
} from '@/data/mockData';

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

export const seedCollections = {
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

export const seedSettings = {
  id: 'shop',
  ...settingsDefaults,
  logoName: 'shop-logo.png',
  logoUrl: '',
  compactSidebar: false,
};
