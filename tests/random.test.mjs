import test from 'node:test';
import assert from 'node:assert/strict';
import { setSeed, randRange, sample } from '../src/random.js';

test('same IPv4 seed reproduces the same pattern', () => {
  setSeed('192.168.1.1');
  const first = [randRange(-5, 5), randRange(0, 10), sample([1, 2, 3, 4])];

  setSeed('192.168.1.1');
  const second = [randRange(-5, 5), randRange(0, 10), sample([1, 2, 3, 4])];

  assert.deepEqual(first, second);
});

test('different IP addresses produce different sequences', () => {
  setSeed('192.168.1.1');
  const first = [randRange(-5, 5), randRange(0, 10), sample([1, 2, 3, 4])];

  setSeed('192.168.1.2');
  const second = [randRange(-5, 5), randRange(0, 10), sample([1, 2, 3, 4])];

  assert.notDeepEqual(first, second);
});
