import assert from 'node:assert/strict';
import { loadDraftsFromStorage } from '../src/hooks/useSqlEditorDraft';
import {
  getItem,
  getJSON,
  getStorageHealth,
  remove,
  setItem,
  setJSON,
  StorageLike,
  subscribeStorageHealth,
} from '../src/utils/safeStorage';

class MemoryStorage implements StorageLike {
  values = new Map<string, string>();
  failWrite: Error | null = null;
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void {
    if (this.failWrite) throw this.failWrite;
    this.values.set(key, value);
  }
  removeItem(key: string): void { this.values.delete(key); }
}

const storage = new MemoryStorage();
const states: string[] = [];
const unsubscribe = subscribeStorageHealth((state) => states.push(state.status));

assert.equal(setItem('plain', 'value', storage), true);
assert.equal(getItem('plain', storage), 'value');
assert.equal(setJSON('data', { ok: true }, storage), true);
assert.deepEqual(getJSON('data', { ok: false }, storage), { ok: true });
storage.values.set('corrupt', '{broken');
assert.equal(getJSON('corrupt', 'fallback', storage), 'fallback');
assert.deepEqual(getStorageHealth(), { status: 'corrupt', key: 'corrupt' });
storage.values.set('queryforge_drafts_v2', '{broken');
assert.deepEqual(loadDraftsFromStorage(storage), {});
assert.deepEqual(getStorageHealth(), { status: 'corrupt', key: 'queryforge_drafts_v2' });
assert.equal(setItem('disabled', 'x', null), false);
assert.equal(getStorageHealth().status, 'unavailable');
storage.failWrite = new DOMException('storage full', 'QuotaExceededError');
assert.equal(setJSON('quota', {}, storage), false);
assert.deepEqual(getStorageHealth(), { status: 'quota-exceeded', key: 'quota' });
assert.equal(getItem('plain', storage), 'value');
assert.deepEqual(getStorageHealth(), { status: 'quota-exceeded', key: 'quota' });
storage.failWrite = null;
assert.equal(remove('data', storage), true);
assert.equal(storage.getItem('data'), null);
assert.deepEqual(getStorageHealth(), { status: 'healthy' });
const countBeforeHealthyRead = states.length;
assert.equal(getItem('plain', storage), 'value');
assert.equal(states.length, countBeforeHealthyRead, 'Repeated healthy reads should not spam listeners');
storage.values.set('corrupt-key', '{bad');
assert.equal(getJSON('corrupt-key', null, storage), null);
assert.deepEqual(getStorageHealth(), { status: 'corrupt', key: 'corrupt-key' });
assert.equal(getItem('plain', storage), 'value');
assert.deepEqual(getStorageHealth(), { status: 'corrupt', key: 'corrupt-key' });
assert.ok(states.includes('corrupt') && states.includes('unavailable') && states.includes('quota-exceeded'));
unsubscribe();

console.log('✓ Safe storage reads, writes, corrupt data, unavailable storage, quota, removal, and health subscriptions passed.');
