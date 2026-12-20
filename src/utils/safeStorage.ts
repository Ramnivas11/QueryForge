export type StorageHealth =
  | { status: 'healthy' }
  | { status: 'unavailable'; reason: string }
  | { status: 'corrupt'; key: string }
  | { status: 'quota-exceeded'; key: string }
  | { status: 'error'; key?: string; reason: string };

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

type StorageListener = (health: StorageHealth) => void;
type StorageReader = Pick<StorageLike, 'getItem'>;
const listeners = new Set<StorageListener>();
let health: StorageHealth = { status: 'healthy' };

function publish(next: StorageHealth): void {
  health = next;
  for (const listener of listeners) listener(health);
}

function recoverFromUnavailable(): void {
  if (health.status === 'unavailable') {
    publish({ status: 'healthy' });
  }
}

function recoverFromWriteFailure(key: string): void {
  if (
    health.status === 'unavailable' ||
    health.status === 'quota-exceeded' ||
    ((health.status === 'error' || health.status === 'corrupt') && health.key === key)
  ) {
    publish({ status: 'healthy' });
  }
}

function resolveStorage(storage?: StorageLike | null): StorageLike | null {
  if (storage !== undefined) return storage;
  try {
    const host = globalThis as typeof globalThis & { localStorage?: StorageLike };
    return host.localStorage ?? null;
  } catch (error) {
    publish({ status: 'unavailable', reason: errorMessage(error) });
    return null;
  }
}

function resolveReader(storage?: StorageReader | null): StorageReader | null {
  if (storage !== undefined) return storage;
  try {
    const host = globalThis as typeof globalThis & { localStorage?: StorageReader };
    return host.localStorage ?? null;
  } catch (error) {
    publish({ status: 'unavailable', reason: errorMessage(error) });
    return null;
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

export function getStorageHealth(): StorageHealth {
  return health;
}

export function subscribeStorageHealth(listener: StorageListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getItem(key: string, storage?: StorageReader | null): string | null {
  const target = resolveReader(storage);
  if (!target) {
    publish({ status: 'unavailable', reason: 'Browser storage is unavailable.' });
    return null;
  }
  try {
    const value = target.getItem(key);
    recoverFromUnavailable();
    return value;
  } catch (error) {
    publish({ status: 'unavailable', reason: errorMessage(error) });
    return null;
  }
}

export function getJSON<T>(
  key: string,
  fallback: T,
  storage?: StorageReader | null
): T {
  const raw = getItem(key, storage);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    publish({ status: 'corrupt', key });
    return fallback;
  }
}

export function setItem(
  key: string,
  value: string,
  storage?: StorageLike | null
): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    publish({ status: 'unavailable', reason: 'Browser storage is unavailable.' });
    return false;
  }
  try {
    target.setItem(key, value);
    recoverFromWriteFailure(key);
    return true;
  } catch (error) {
    publish(
      isQuotaError(error)
        ? { status: 'quota-exceeded', key }
        : { status: 'error', key, reason: errorMessage(error) }
    );
    return false;
  }
}

export function setJSON(
  key: string,
  value: unknown,
  storage?: StorageLike | null
): boolean {
  try {
    return setItem(key, JSON.stringify(value), storage);
  } catch (error) {
    publish({ status: 'error', key, reason: errorMessage(error) });
    return false;
  }
}

export function remove(key: string, storage?: StorageLike | null): boolean {
  const target = resolveStorage(storage);
  if (!target) {
    publish({ status: 'unavailable', reason: 'Browser storage is unavailable.' });
    return false;
  }
  try {
    target.removeItem(key);
    recoverFromWriteFailure(key);
    return true;
  } catch (error) {
    publish({ status: 'error', key, reason: errorMessage(error) });
    return false;
  }
}

// Compatibility adapter for call sites that need the Storage interface shape.
export const safeLocalStorage: StorageLike = {
  getItem(key) {
    return getItem(key);
  },
  setItem(key, value) {
    setItem(key, value);
  },
  removeItem(key) {
    remove(key);
  },
};
