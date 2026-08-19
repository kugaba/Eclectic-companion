/**
 * Eclectic Companion Pro - Local Persistence & Clean Data Storage Service
 * Handles user-authored data persistence across sessions with zero stock/sample bloat.
 */

export function purgeLegacyMockData(): void {
  try {
    const PURGE_KEY = 'eclectic_pure_blank_slate_v5';
    if (localStorage.getItem(PURGE_KEY) !== 'true') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('eclectic_') || k.startsWith('ecp_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(PURGE_KEY, 'true');
    }
  } catch (err) {
    console.warn('Could not run storage purge', err);
  }
}
purgeLegacyMockData();

export function loadStoredData<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item) {
      return JSON.parse(item) as T;
    }
  } catch (err) {
    console.warn(`Could not load stored data for key: ${key}`, err);
  }
  return defaultValue;
}

export function saveStoredData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not save stored data for key: ${key}`, err);
  }
}

export function removeStoredData(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`Could not remove stored data for key: ${key}`, err);
  }
}

export function clearAllStoredData(): void {
  try {
    const keysToPreserve = ['eclectic_auth_user'];
    const auth = localStorage.getItem('eclectic_auth_user');
    localStorage.clear();
    if (auth) {
      localStorage.setItem('eclectic_auth_user', auth);
    }
  } catch (err) {
    console.warn('Could not clear stored data', err);
  }
}
