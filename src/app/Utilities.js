// Global variable
export const ADMIN_EMAIL = 'admin@anhquoc.com';
export const ADMIN_URL = '/admin';
export const SHIPPING_FEE = 8;
export const CREATE_HMAC_ALGORITHM = 'sha256';

export const getFilteredData = (data, searchQuery) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return data.filter((item) => {
      if (!normalizedQuery) return true;
  
      const searchableText = getAllValuesOfObject(item)
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
  
      return searchableText.includes(normalizedQuery);
    });
}

export const getAllValuesOfObject = (obj) => {
  const values = [];
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      values.push(obj[key]);
    }
  }
  return values;
};

export const getProductThumbnail = (product) => {
  if (!product) return '/placeholder.png';
  return product.thumbnail || product.images?.[0] || product.image || '/placeholder.png';
}

export const getProductName = (product) => {
  if (!product) return 'Untitled product';
  return product.title || product.name || 'Untitled product';
}

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function getFieldValueOfAURL(request, fieldName) {
  return new URL(request.url).searchParams.get(fieldName)?.trim().toLowerCase();
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value) || 0);
}

export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatStatus(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getEscapeEmail(email) {
  return email.replace(/[^a-zA-Z0-9]/g, '_');
}