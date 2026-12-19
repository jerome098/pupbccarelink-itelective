import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const storage = new Map([
  ['carelink.nurse.signatory', 'self'],
  ['carelink.nurse.esignature', JSON.stringify({ type: 'text', data: 'Stale cached signature' })],
]);

globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key),
};

const source = readFileSync(new URL('./services/documentSignatory.js', import.meta.url), 'utf8')
  .replace(
    "from '../utils/escapeHtml'",
    `from '${new URL('./utils/escapeHtml.js', import.meta.url).href}'`
  );
const sourceUrl = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
const { currentSignatory } = await import(sourceUrl);

test('selected self signatory uses the record snapshot instead of a stale cache', () => {
  const signatory = currentSignatory({}, {
    esignType: 'text',
    esignData: 'Fresh record signature',
  });

  assert.equal(signatory.esignData, 'Fresh record signature');
});

test('selected self signatory uses the record snapshot when its cache is missing', () => {
  storage.delete('carelink.nurse.esignature');

  const signatory = currentSignatory({}, {
    esignType: 'draw',
    esignData: 'Fresh record signature',
  });

  assert.equal(signatory.esignData, 'Fresh record signature');
  assert.equal(signatory.esignType, 'draw');
});
