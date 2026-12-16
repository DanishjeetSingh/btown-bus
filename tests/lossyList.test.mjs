import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { lossyList } from '../src/transit/lossyList.ts';

const buses = lossyList(z.object({ lat: z.coerce.number() }));

test('one broken feed entry does not lose the rest of the list', () => {
  assert.deepEqual(buses.parse([{ lat: 1 }, { lat: 'broken' }, null, { lat: '3' }]), [{ lat: 1 }, { lat: 3 }]);
  assert.deepEqual(buses.parse([]), []);
});

test('a list with nothing readable still fails', () => {
  assert.equal(buses.safeParse([{ lat: 'broken' }]).success, false);
  assert.equal(buses.safeParse({ error: 'down' }).success, false);
});
