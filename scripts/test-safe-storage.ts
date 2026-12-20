import assert from 'node:assert/strict';
import { loadDraftsFromStorage } from '../src/hooks/useSqlEditorDraft';
import {
  MAX_BACKUP_FILE_BYTES,
  validateAndParseBackupJson,
} from '../src/utils/srsHelper';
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

// Backup import hardening tests
const validBackup = {
  version: 1,
  exportedAt: '2026-12-20T00:00:00.000Z',
  solvedIds: ['q-001', 'q-002'],
  drafts: { 'q-001': 'SELECT 1;' },
  attempts: { 'q-001': { attempts: 2, solvedAt: '2026-12-20T00:00:00.000Z', bestSeconds: 12 } },
  highScores: [
    {
      score: 450,
      solvedCount: 5,
      totalQuestions: 5,
      timeSpentSeconds: 120,
      maxStreak: 5,
      grade: 'S-Tier',
      achievedAt: '2026-12-20T00:00:00.000Z',
    },
  ],
  reviewSchedule: {
    'q-001': { intervalDays: 3, nextReviewAt: 1797758386217, lastReviewedAt: 1797500000000 },
  },
};

// 1. Valid backup roundtrip
const roundtrip = validateAndParseBackupJson(JSON.stringify(validBackup));
assert.equal(roundtrip.ok, true, 'Valid backup should pass validation');
if (roundtrip.ok) {
  assert.deepEqual(roundtrip.data.solvedIds, ['q-001', 'q-002']);
  assert.equal(roundtrip.data.highScores.length, 1);
  assert.equal(roundtrip.data.highScores[0].grade, 'S-Tier');
}

// 2. Oversized backup (> 5 MB)
const oversized = `{"version":1,"pad":"${'a'.repeat(MAX_BACKUP_FILE_BYTES + 1)}"}`;
const oversizedResult = validateAndParseBackupJson(oversized);
assert.equal(oversizedResult.ok, false, 'Oversized backup must be rejected');
if (!oversizedResult.ok) {
  assert.match(oversizedResult.error, /too large/i);
}

// 3. __proto__ / constructor / prototype pollution payload
const protoPayload = JSON.stringify({
  ...validBackup,
  drafts: undefined,
});
const rawProto = protoPayload.replace(
  '"solvedIds":',
  '"drafts":{"__proto__":"evil","constructor":"evil","prototype":"evil","q-001":"SELECT 1;"},"solvedIds":'
);
const protoResult = validateAndParseBackupJson(rawProto);
assert.equal(protoResult.ok, true, 'Pollution keys inside drafts should be stripped safely');
if (protoResult.ok) {
  assert.equal(Object.prototype.hasOwnProperty.call(protoResult.data.drafts, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(protoResult.data.drafts, 'constructor'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(protoResult.data.drafts, 'prototype'), false);
  assert.equal(protoResult.data.drafts['q-001'], 'SELECT 1;');
}
const topLevelExtra = validateAndParseBackupJson(JSON.stringify({ ...validBackup, evilKey: true }));
assert.equal(topLevelExtra.ok, false, 'Unknown top-level keys must be rejected');

// 4. Malformed highScores
const badHighScore = validateAndParseBackupJson(
  JSON.stringify({
    ...validBackup,
    highScores: [{ score: -10, solvedCount: 1, totalQuestions: 5, timeSpentSeconds: 10, maxStreak: 1, grade: 'Z-Tier', achievedAt: 'now' }],
  })
);
assert.equal(badHighScore.ok, false, 'Malformed highScores entry must be rejected');
if (!badHighScore.ok) {
  assert.match(badHighScore.error, /highScores/);
}

console.log('✓ Backup import hardening tests (roundtrip, oversized, __proto__, unknown keys, malformed highScores) passed.');
