const STORAGE_KEY = 'boxstudio.quoteThanks';

function clip(value, max) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function saveQuoteThanks(receipt) {
  if (typeof window === 'undefined') return;
  const payload = {
    name: clip(receipt?.name, 80),
    email: clip(receipt?.email, 120),
    phone: clip(receipt?.phone, 40),
    productName: clip(receipt?.productName, 140),
    quantity: clip(receipt?.quantity, 24),
    summary: String(receipt?.summary || '').slice(0, 8000),
    submittedAt: Date.now(),
  };
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Private browsing can block session storage; the thanks page still works.
  }
}

export function readQuoteThanks() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return {
      name: clip(data.name, 80),
      email: clip(data.email, 120),
      phone: clip(data.phone, 40),
      productName: clip(data.productName, 140),
      quantity: clip(data.quantity, 24),
      summary: String(data.summary || ''),
    };
  } catch {
    return null;
  }
}

export function firstNameFrom(name) {
  const first = clip(name, 80).split(' ')[0] || '';
  if (!first) return '';
  return first;
}
