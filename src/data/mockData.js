const encodeSvg = (svg) => `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

export const createDeviceImage = (title, colorA, colorB) =>
  encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160" fill="none">
      <defs>
        <linearGradient id="g" x1="12" y1="12" x2="148" y2="148" gradientUnits="userSpaceOnUse">
          <stop stop-color="${colorA}" />
          <stop offset="1" stop-color="${colorB}" />
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="28" fill="url(#g)" />
      <rect x="44" y="20" width="72" height="120" rx="18" fill="#F8FBFF" fill-opacity="0.92"/>
      <rect x="54" y="34" width="52" height="72" rx="10" fill="#162131" fill-opacity="0.95"/>
      <rect x="66" y="114" width="28" height="6" rx="3" fill="#CBD5E4"/>
      <text x="80" y="148" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="14" fill="white">${title}</text>
    </svg>
  `);

export const dashboardStats = [
  { title: 'Today Sales', value: 248500, change: '+12.4%', tone: 'brand' },
  { title: 'Monthly Revenue', value: 3240000, change: '+8.1%', tone: 'accent' },
  { title: 'Pending Repairs', value: 14, change: '3 urgent', tone: 'warning' },
  { title: 'Recharge Earnings', value: 68400, change: '+9.8%', tone: 'brand' },
  { title: 'Low Stock Items', value: 19, change: 'Need reorder', tone: 'danger' },
  { title: 'Expenses Today', value: 27400, change: 'Within budget', tone: 'info' },
];

export const weeklySales = [
  { day: 'Mon', sales: 92000, orders: 18 },
  { day: 'Tue', sales: 118000, orders: 24 },
  { day: 'Wed', sales: 97000, orders: 19 },
  { day: 'Thu', sales: 128000, orders: 28 },
  { day: 'Fri', sales: 154000, orders: 33 },
  { day: 'Sat', sales: 182000, orders: 41 },
  { day: 'Sun', sales: 134000, orders: 26 },
];

export const categorySales = [
  { name: 'Smartphones', value: 46, amount: 1450000 },
  { name: 'Accessories', value: 21, amount: 662000 },
  { name: 'Repairs', value: 13, amount: 403000 },
  { name: 'Recharge', value: 11, amount: 332000 },
  { name: 'Internet', value: 9, amount: 289000 },
];

export const monthlyProfit = [
  { month: 'Jan', profit: 310000 },
  { month: 'Feb', profit: 356000 },
  { month: 'Mar', profit: 338000 },
  { month: 'Apr', profit: 402000 },
  { month: 'May', profit: 458000 },
  { month: 'Jun', profit: 436000 },
];

export const salesOrders = [
  { id: 'S-1001', customer: 'Ali Hassan', items: 3, amount: 87500, status: 'Paid', time: '10:05 AM', type: 'Retail' },
  { id: 'S-1002', customer: 'Areeba Khan', items: 1, amount: 26500, status: 'Paid', time: '11:14 AM', type: 'Recharge' },
  { id: 'S-1003', customer: 'Usman Tariq', items: 4, amount: 132000, status: 'Processing', time: '12:06 PM', type: 'Wholesale' },
  { id: 'S-1004', customer: 'Danish Shah', items: 2, amount: 18900, status: 'Paid', time: '01:42 PM', type: 'Accessories' },
  { id: 'S-1005', customer: 'Hina Javed', items: 1, amount: 5800, status: 'Pending', time: '03:03 PM', type: 'Repair Deposit' },
  { id: 'S-1006', customer: 'Nouman Ali', items: 2, amount: 46200, status: 'Paid', time: '04:25 PM', type: 'Retail' },
];

export const repairJobs = [
  { id: 'R-210', customer: 'Fahad Malik', phone: 'iPhone 12 Pro', problem: 'Display replacement', charges: 24000, status: 'Pending', date: '2026-04-18', priority: 'High' },
  { id: 'R-211', customer: 'Ayesha Noor', phone: 'Samsung A54', problem: 'Charging port issue', charges: 6500, status: 'In Progress', date: '2026-04-19', priority: 'Medium' },
  { id: 'R-212', customer: 'Bilal Raza', phone: 'Redmi Note 13', problem: 'Back glass repair', charges: 4200, status: 'Completed', date: '2026-04-17', priority: 'Low' },
  { id: 'R-213', customer: 'Hamza Amir', phone: 'Oppo Reno 10', problem: 'Battery draining fast', charges: 3800, status: 'Pending', date: '2026-04-20', priority: 'Medium' },
  { id: 'R-214', customer: 'Sidra Iqbal', phone: 'Vivo V29', problem: 'Water damage cleaning', charges: 12000, status: 'In Progress', date: '2026-04-16', priority: 'High' },
  { id: 'R-215', customer: 'Muneeb Shah', phone: 'Google Pixel 7', problem: 'Camera lens replacement', charges: 9800, status: 'Pending', date: '2026-04-21', priority: 'High' },
];

export const lowStockItems = [
  { id: 'P-09', name: 'AirDots Pro', category: 'Accessories', stock: 4, reorderLevel: 10, supplier: 'TechHub Traders' },
  { id: 'P-10', name: 'Type-C 67W Charger', category: 'Accessories', stock: 7, reorderLevel: 15, supplier: 'ChargeMax Co.' },
  { id: 'P-11', name: 'Tempered Glass iPhone 14', category: 'Protection', stock: 5, reorderLevel: 20, supplier: 'GlassPoint' },
  { id: 'P-12', name: 'Samsung A35 8/256', category: 'Smartphones', stock: 2, reorderLevel: 6, supplier: 'SmartLink' },
];

export const categories = [
  { id: 'C-01', name: 'Smartphones', items: 54, margin: '18%', status: 'Active' },
  { id: 'C-02', name: 'Accessories', items: 128, margin: '32%', status: 'Active' },
  { id: 'C-03', name: 'Protection', items: 72, margin: '26%', status: 'Active' },
  { id: 'C-04', name: 'Repair Parts', items: 84, margin: '20%', status: 'Active' },
  { id: 'C-05', name: 'Internet Packages', items: 26, margin: '12%', status: 'Active' },
  { id: 'C-06', name: 'Legacy Phones', items: 12, margin: '10%', status: 'Limited' },
];

export const products = [
  {
    id: 'P-1001',
    name: 'iPhone 15 Pro Max',
    image: createDeviceImage('iPhone 15', '#13233B', '#3CCFAA'),
    category: 'Smartphones',
    brand: 'Apple',
    purchasePrice: 335000,
    salePrice: 369000,
    stock: 6,
    sku: 'APL-15PM-256',
    status: 'In Stock',
  },
  {
    id: 'P-1002',
    name: 'Samsung Galaxy S24',
    image: createDeviceImage('Galaxy S24', '#28405F', '#7BE8CA'),
    category: 'Smartphones',
    brand: 'Samsung',
    purchasePrice: 214000,
    salePrice: 239500,
    stock: 9,
    sku: 'SMS-S24-256',
    status: 'In Stock',
  },
  {
    id: 'P-1003',
    name: 'Redmi Note 13 Pro',
    image: createDeviceImage('Redmi 13', '#4D6182', '#FFB85B'),
    category: 'Smartphones',
    brand: 'Xiaomi',
    purchasePrice: 74500,
    salePrice: 85900,
    stock: 14,
    sku: 'XMI-RN13P',
    status: 'In Stock',
  },
  {
    id: 'P-1004',
    name: 'AirPods Pro 2',
    image: createDeviceImage('AirPods', '#0D4A3D', '#10B58C'),
    category: 'Accessories',
    brand: 'Apple',
    purchasePrice: 48500,
    salePrice: 55900,
    stock: 4,
    sku: 'APL-APP2',
    status: 'Low Stock',
  },
  {
    id: 'P-1005',
    name: 'Anker 65W Charger',
    image: createDeviceImage('Anker', '#EF7D2F', '#FFD69C'),
    category: 'Accessories',
    brand: 'Anker',
    purchasePrice: 4800,
    salePrice: 6500,
    stock: 21,
    sku: 'ANK-65W-GAN',
    status: 'In Stock',
  },
  {
    id: 'P-1006',
    name: 'Samsung A35 8/256',
    image: createDeviceImage('A35', '#13233B', '#FB9725'),
    category: 'Smartphones',
    brand: 'Samsung',
    purchasePrice: 101500,
    salePrice: 116000,
    stock: 2,
    sku: 'SMS-A35-256',
    status: 'Low Stock',
  },
  {
    id: 'P-1007',
    name: 'Tempered Glass Pack',
    image: createDeviceImage('Glass', '#3A4A65', '#D7FAF0'),
    category: 'Protection',
    brand: 'Generic',
    purchasePrice: 120,
    salePrice: 450,
    stock: 0,
    sku: 'ACC-GLS-14',
    status: 'Out of Stock',
  },
];

export const posProducts = products.map((product, index) => ({
  ...product,
  featured: index < 5,
}));

export const rechargeHistory = [
  { id: 'RC-01', mobile: '03001234567', network: 'Jazz', amount: 500, commission: 18, date: '2026-04-21', status: 'Successful' },
  { id: 'RC-02', mobile: '03111234567', network: 'Zong', amount: 1000, commission: 35, date: '2026-04-21', status: 'Successful' },
  { id: 'RC-03', mobile: '03221234567', network: 'Telenor', amount: 250, commission: 9, date: '2026-04-20', status: 'Successful' },
  { id: 'RC-04', mobile: '03331234567', network: 'Ufone', amount: 300, commission: 10, date: '2026-04-19', status: 'Pending' },
];

export const packageCatalog = [
  { id: 'PK-01', name: 'Jazz Weekly Max', network: 'Jazz', amount: 530, commission: 24, validity: '7 Days' },
  { id: 'PK-02', name: 'Zong Monthly Pro', network: 'Zong', amount: 1200, commission: 52, validity: '30 Days' },
  { id: 'PK-03', name: 'Telenor 4G Lite', network: 'Telenor', amount: 350, commission: 15, validity: '7 Days' },
  { id: 'PK-04', name: 'Ufone Super Card', network: 'Ufone', amount: 999, commission: 41, validity: '30 Days' },
];

export const packageHistory = [
  { id: 'IP-01', mobile: '03095554444', network: 'Jazz', packageName: 'Jazz Weekly Max', amount: 530, commission: 24, date: '2026-04-21' },
  { id: 'IP-02', mobile: '03198887777', network: 'Zong', packageName: 'Zong Monthly Pro', amount: 1200, commission: 52, date: '2026-04-21' },
  { id: 'IP-03', mobile: '03211239876', network: 'Telenor', packageName: 'Telenor 4G Lite', amount: 350, commission: 15, date: '2026-04-20' },
];

export const moneyTransfers = [
  { id: 'MT-01', customer: 'Sarmad Rauf', mobile: '03018881234', wallet: 'Easypaisa', type: 'Send', amount: 25000, fee: 350, status: 'Completed', date: '2026-04-21' },
  { id: 'MT-02', customer: 'Iqra Siddiq', mobile: '03150004567', wallet: 'JazzCash', type: 'Receive', amount: 18000, fee: 220, status: 'Completed', date: '2026-04-21' },
  { id: 'MT-03', customer: 'Asad Mehmood', mobile: '03218889990', wallet: 'Easypaisa', type: 'Send', amount: 42000, fee: 580, status: 'Pending', date: '2026-04-20' },
];

export const expenses = [
  { id: 'EX-01', title: 'Shop electricity bill', amount: 12400, notes: 'April billing cycle', date: '2026-04-21', category: 'Utilities' },
  { id: 'EX-02', title: 'Packing materials', amount: 2300, notes: 'Covers and shopping bags', date: '2026-04-21', category: 'Supplies' },
  { id: 'EX-03', title: 'Technician allowance', amount: 4500, notes: 'Weekend repairs shift', date: '2026-04-20', category: 'Staff' },
  { id: 'EX-04', title: 'Courier charges', amount: 1850, notes: 'Supplier return order', date: '2026-04-19', category: 'Logistics' },
];

export const customers = [
  { id: 'CU-01', name: 'Ali Hassan', mobile: '03001234567', visits: 12, totalSpent: 284000, purchases: '3 phones, 7 accessories', repairs: '1 completed repair', lastVisit: '2026-04-21' },
  { id: 'CU-02', name: 'Areeba Khan', mobile: '03111234567', visits: 5, totalSpent: 92800, purchases: '1 phone, 2 package recharges', repairs: 'No repair history', lastVisit: '2026-04-20' },
  { id: 'CU-03', name: 'Usman Tariq', mobile: '03221234567', visits: 9, totalSpent: 416000, purchases: 'Bulk accessories orders', repairs: '2 in-progress repairs', lastVisit: '2026-04-18' },
  { id: 'CU-04', name: 'Hina Javed', mobile: '03331234567', visits: 4, totalSpent: 65800, purchases: 'Accessories and recharge', repairs: 'Pending screen replacement', lastVisit: '2026-04-21' },
];

export const suppliers = [
  { id: 'SU-01', name: 'TechHub Traders', contact: '03004561234', location: 'Hafeez Center, Lahore', products: 'Phones & accessories', purchases: 18, status: 'Active' },
  { id: 'SU-02', name: 'SmartLink Distribution', contact: '03174567890', location: 'Saddar, Karachi', products: 'Samsung and Vivo units', purchases: 11, status: 'Active' },
  { id: 'SU-03', name: 'ChargeMax Co.', contact: '03211239876', location: 'Blue Area, Islamabad', products: 'Chargers & power banks', purchases: 9, status: 'Preferred' },
  { id: 'SU-04', name: 'GlassPoint Supplies', contact: '03451230987', location: 'Hall Road, Lahore', products: 'Screen guards and covers', purchases: 14, status: 'Active' },
];

export const users = [
  { id: 'U-01', name: 'Hamza Siddiq', role: 'Admin', email: 'hamza@mobileshop.local', phone: '03000001111', status: 'Active' },
  { id: 'U-02', name: 'Noor Fatima', role: 'Staff', email: 'noor@mobileshop.local', phone: '03110002222', status: 'Active' },
  { id: 'U-03', name: 'Rehan Malik', role: 'Staff', email: 'rehan@mobileshop.local', phone: '03220003333', status: 'Active' },
  { id: 'U-04', name: 'Abeer Khan', role: 'Staff', email: 'abeer@mobileshop.local', phone: '03330004444', status: 'Inactive' },
];

export const notifications = [
  { id: 'N-01', title: 'Repair pickup due today', detail: '3 customers have completed repairs waiting for pickup.', time: '5 min ago' },
  { id: 'N-02', title: 'Stock alert generated', detail: 'Samsung A35 and AirPods Pro 2 need replenishment.', time: '24 min ago' },
  { id: 'N-03', title: 'Daily revenue target reached', detail: 'Today sales crossed 82% of target before evening.', time: '1 hr ago' },
];

export const reportSummary = {
  daily: { sales: 248500, profit: 62400, repairs: 4, recharge: 37, expenses: 27400 },
  monthly: { sales: 3240000, profit: 438000, repairs: 86, recharge: 612, expenses: 482000 },
};

export const reportSeries = [
  { name: 'Week 1', sales: 620000, profit: 98000, recharge: 22000, repairs: 38000 },
  { name: 'Week 2', sales: 704000, profit: 111000, recharge: 26400, repairs: 45600 },
  { name: 'Week 3', sales: 755000, profit: 123000, recharge: 29400, repairs: 51200 },
  { name: 'Week 4', sales: 840000, profit: 136000, recharge: 31800, repairs: 55800 },
];

export const networks = ['Jazz', 'Zong', 'Telenor', 'Ufone'];

export const paymentMethods = ['Cash', 'Card', 'Bank Transfer', 'EasyPaisa', 'JazzCash'];

export const settingsDefaults = {
  shopName: 'Mobile Shop Management System',
  currency: 'PKR',
  taxRate: 3,
  receiptFooter: 'Thank you for shopping with us.',
  profileName: 'Hamza Siddiq',
  profileEmail: 'hamza@mobileshop.local',
};
