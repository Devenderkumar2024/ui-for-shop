import { formatCurrency, getDateValue, isoDateString } from '@/lib/utils';

function buildRange(referenceDate, count, unit) {
  const base = getDateValue(referenceDate);
  const items = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const next = new Date(base);

    if (unit === 'day') {
      next.setDate(base.getDate() - index);
    } else {
      next.setMonth(base.getMonth() - index, 1);
    }

    items.push(next);
  }

  return items;
}

function getReferenceDate(collections) {
  const candidates = collections
    .flat()
    .map((item) => getDateValue(item?.createdAt || item?.updatedAt || item?.date))
    .filter((item) => !Number.isNaN(item.getTime()));

  if (!candidates.length) {
    return new Date();
  }

  return new Date(Math.max(...candidates.map((item) => item.getTime())));
}

function sortByRecent(list) {
  return [...list].sort((left, right) => {
    const leftDate = getDateValue(left.createdAt || left.updatedAt || left.date);
    const rightDate = getDateValue(right.createdAt || right.updatedAt || right.date);
    return rightDate - leftDate;
  });
}

function getSaleCost(order) {
  if (!Array.isArray(order.lineItems)) {
    return Number(order.amount || 0) * 0.72;
  }

  return order.lineItems.reduce(
    (sum, item) => sum + Number(item.purchasePrice || 0) * Number(item.quantity || 0),
    0,
  );
}

function groupByDate(records, field) {
  return records.reduce((accumulator, record) => {
    const key = isoDateString(record.createdAt || record.updatedAt || record.date);
    accumulator[key] = (accumulator[key] || 0) + Number(record[field] || 0);
    return accumulator;
  }, {});
}

function groupByMonth(records, field) {
  return records.reduce((accumulator, record) => {
    const date = getDateValue(record.createdAt || record.updatedAt || record.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    accumulator[key] = (accumulator[key] || 0) + Number(record[field] || 0);
    return accumulator;
  }, {});
}

export function computeAnalytics({
  products = [],
  salesOrders = [],
  repairs = [],
  recharges = [],
  packageHistory = [],
  moneyTransfers = [],
  expenses = [],
}) {
  const referenceDate = getReferenceDate([
    products,
    salesOrders,
    repairs,
    recharges,
    packageHistory,
    moneyTransfers,
    expenses,
  ]);
  const todayKey = isoDateString(referenceDate);
  const currentMonth = getDateValue(referenceDate).getMonth();
  const currentYear = getDateValue(referenceDate).getFullYear();

  const todaySales = salesOrders
    .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const monthlyRevenue = salesOrders
    .filter((item) => {
      const date = getDateValue(item.createdAt || item.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const pendingRepairsCount = repairs.filter((item) => item.status !== 'Completed').length;

  const rechargeEarnings = [...recharges, ...packageHistory]
    .filter((item) => {
      const date = getDateValue(item.createdAt || item.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, item) => sum + Number(item.commission || 0), 0);

  const lowStockAlerts = products
    .filter((item) => Number(item.stock || 0) <= Number(item.reorderLevel || 5))
    .map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      stock: Number(item.stock || 0),
      reorderLevel: Number(item.reorderLevel || 5),
      supplier: item.supplier || 'General Supplier',
    }))
    .sort((left, right) => left.stock - right.stock);

  const todayExpenses = expenses
    .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const dashboardStats = [
    { title: 'Today Sales', value: todaySales, change: `${salesOrders.filter((item) => isoDateString(item.createdAt || item.date) === todayKey).length} orders`, tone: 'brand' },
    { title: 'Monthly Revenue', value: monthlyRevenue, change: `${getDateValue(referenceDate).toLocaleString('en', { month: 'long' })} performance`, tone: 'accent' },
    { title: 'Pending Repairs', value: pendingRepairsCount, change: `${repairs.filter((item) => item.priority === 'High' && item.status !== 'Completed').length} urgent`, tone: 'warning' },
    { title: 'Recharge Earnings', value: rechargeEarnings, change: `${recharges.length + packageHistory.length} service orders`, tone: 'brand' },
    { title: 'Low Stock Items', value: lowStockAlerts.length, change: lowStockAlerts.length ? 'Needs reorder' : 'Healthy stock', tone: 'danger' },
    { title: 'Expenses Today', value: todayExpenses, change: formatCurrency(todayExpenses), tone: 'info' },
  ];

  const weeklyRevenueMap = groupByDate(salesOrders, 'amount');
  const weeklySales = buildRange(referenceDate, 7, 'day').map((date) => {
    const key = isoDateString(date);
    const daySales = weeklyRevenueMap[key] || 0;
    const dayOrders = salesOrders.filter((item) => isoDateString(item.createdAt || item.date) === key).length;

    return {
      day: date.toLocaleString('en', { weekday: 'short' }),
      sales: daySales,
      orders: dayOrders,
    };
  });

  const categoryMap = {};

  salesOrders.forEach((order) => {
    if (Array.isArray(order.lineItems) && order.lineItems.length) {
      order.lineItems.forEach((item) => {
        const key = item.category || 'Other';
        categoryMap[key] = (categoryMap[key] || 0) + Number(item.salePrice || 0) * Number(item.quantity || 0);
      });
      return;
    }

    const key = order.type || 'Other';
    categoryMap[key] = (categoryMap[key] || 0) + Number(order.amount || 0);
  });

  const categorySales = Object.entries(categoryMap)
    .map(([name, amount]) => ({ name, value: amount }))
    .sort((left, right) => right.value - left.value)
    .slice(0, 5);

  const salesProfitMap = groupByMonth(salesOrders.map((order) => ({
    ...order,
    profit: Number(order.amount || 0) - getSaleCost(order),
  })), 'profit');
  const repairsRevenueMap = groupByMonth(repairs, 'charges');
  const rechargeRevenueMap = groupByMonth([...recharges, ...packageHistory], 'commission');
  const transferRevenueMap = groupByMonth(moneyTransfers, 'fee');
  const expenseMap = groupByMonth(expenses, 'amount');

  const monthlyProfit = buildRange(referenceDate, 6, 'month').map((date) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const profit =
      (salesProfitMap[key] || 0) +
      (repairsRevenueMap[key] || 0) +
      (rechargeRevenueMap[key] || 0) +
      (transferRevenueMap[key] || 0) -
      (expenseMap[key] || 0);

    return {
      month: date.toLocaleString('en', { month: 'short' }),
      profit,
    };
  });

  const reportSeries = buildRange(referenceDate, 4, 'month').map((date, index) => {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      name: `Week ${index + 1}`,
      sales: salesOrders
        .filter((item) => {
          const itemDate = getDateValue(item.createdAt || item.date);
          return itemDate.getMonth() === date.getMonth() && itemDate.getFullYear() === date.getFullYear();
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),
      profit: monthlyProfit.find((item) => item.month === date.toLocaleString('en', { month: 'short' }))?.profit || 0,
      recharge: rechargeRevenueMap[key] || 0,
      repairs: repairsRevenueMap[key] || 0,
    };
  });

  const dailyProfit = todaySales -
    salesOrders
      .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
      .reduce((sum, item) => sum + getSaleCost(item), 0) +
    [...recharges, ...packageHistory]
      .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
      .reduce((sum, item) => sum + Number(item.commission || 0), 0) +
    repairs
      .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
      .reduce((sum, item) => sum + Number(item.charges || 0), 0) +
    moneyTransfers
      .filter((item) => isoDateString(item.createdAt || item.date) === todayKey)
      .reduce((sum, item) => sum + Number(item.fee || 0), 0) -
    todayExpenses;

  const reportSummary = {
    daily: {
      sales: todaySales,
      profit: dailyProfit,
      repairs: repairs.filter((item) => isoDateString(item.createdAt || item.date) === todayKey).length,
      recharge: recharges.filter((item) => isoDateString(item.createdAt || item.date) === todayKey).length,
      expenses: todayExpenses,
    },
    monthly: {
      sales: monthlyRevenue,
      profit: monthlyProfit[monthlyProfit.length - 1]?.profit || 0,
      repairs: repairs.filter((item) => {
        const date = getDateValue(item.createdAt || item.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length,
      recharge: [...recharges, ...packageHistory].filter((item) => {
        const date = getDateValue(item.createdAt || item.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length,
      expenses: expenses.filter((item) => {
        const date = getDateValue(item.createdAt || item.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).reduce((sum, item) => sum + Number(item.amount || 0), 0),
    },
  };

  return {
    dashboardStats,
    weeklySales,
    categorySales,
    monthlyProfit,
    recentSales: sortByRecent(salesOrders).slice(0, 6),
    pendingRepairs: sortByRecent(repairs.filter((item) => item.status !== 'Completed')).slice(0, 6),
    lowStockAlerts,
    reportSummary,
    reportSeries,
  };
}
