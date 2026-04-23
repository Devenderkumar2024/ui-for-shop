import {
  BarChart3,
  Boxes,
  CreditCard,
  Gauge,
  LogOut,
  PackageSearch,
  ReceiptText,
  Repeat2,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Users,
  UserRoundCog,
  WalletCards,
  Wrench,
} from 'lucide-react';

export const sidebarItems = [
  { label: 'Dashboard', path: '/dashboard', icon: Gauge },
  { label: 'Products', path: '/products', icon: ShoppingBag },
  { label: 'Categories', path: '/categories', icon: Boxes },
  { label: 'Sales / POS', path: '/sales', icon: CreditCard },
  { label: 'Recharge', path: '/recharge', icon: Smartphone },
  { label: 'Internet Packages', path: '/internet-packages', icon: PackageSearch },
  { label: 'Repairs', path: '/repairs', icon: Wrench },
  { label: 'Money Transfer', path: '/money-transfer', icon: Repeat2 },
  { label: 'Expenses', path: '/expenses', icon: WalletCards },
  { label: 'Customers', path: '/customers', icon: Users },
  { label: 'Suppliers', path: '/suppliers', icon: ShieldCheck },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'Users / Staff', path: '/users', icon: UserRoundCog },
  { label: 'Settings', path: '/settings', icon: Settings },
  { label: 'Logout', path: '/logout', icon: LogOut, danger: true },
];

export const quickActions = [
  { title: 'Add Product', description: 'Register a new phone or accessory' },
  { title: 'New Repair Job', description: 'Track an incoming device service' },
  { title: 'Open POS', description: 'Jump into live checkout mode' },
];

export const reportTabs = [
  'Daily report',
  'Monthly report',
  'Sales report',
  'Profit report',
  'Recharge report',
  'Repairs report',
];
