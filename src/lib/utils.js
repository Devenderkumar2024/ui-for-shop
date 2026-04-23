export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function getDateValue(value) {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    return new Date(value.seconds * 1000);
  }

  const nextDate = new Date(value);
  return Number.isNaN(nextDate.getTime()) ? new Date() : nextDate;
}

export function formatCurrency(value, currency = 'PKR') {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactCurrency(value) {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-PK').format(value);
}

export function formatDate(value, options = {}) {
  const nextDate = getDateValue(value);

  return new Intl.DateTimeFormat('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(nextDate);
}

export function formatTime(value, options = {}) {
  return new Intl.DateTimeFormat('en-PK', {
    hour: 'numeric',
    minute: '2-digit',
    ...options,
  }).format(getDateValue(value));
}

export function isoDateString(value = new Date()) {
  const nextDate = getDateValue(value);
  return nextDate.toISOString().slice(0, 10);
}

export function getStatusTone(status) {
  const normalized = String(status).toLowerCase();

  if (
    normalized.includes('active') ||
    normalized.includes('paid') ||
    normalized.includes('completed') ||
    normalized.includes('success') ||
    normalized.includes('in stock') ||
    normalized.includes('available')
  ) {
    return 'success';
  }

  if (
    normalized.includes('progress') ||
    normalized.includes('processing') ||
    normalized.includes('pending') ||
    normalized.includes('scheduled')
  ) {
    return 'warning';
  }

  if (
    normalized.includes('low') ||
    normalized.includes('limited') ||
    normalized.includes('draft')
  ) {
    return 'info';
  }

  return 'danger';
}

export function makeId(prefix = 'item') {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getStatusFromStock(stock) {
  if (Number(stock) <= 0) return 'Out of Stock';
  if (Number(stock) <= 5) return 'Low Stock';
  return 'In Stock';
}

export function filterCollection(collection, query, keys) {
  if (!query) return collection;

  const lowerQuery = query.toLowerCase();

  return collection.filter((item) =>
    keys.some((key) => String(item[key] ?? '').toLowerCase().includes(lowerQuery)),
  );
}
