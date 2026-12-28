import test from 'node:test';
import assert from 'node:assert/strict';
import { index, search } from '../web/find.js';

const cats = [{ id: 'b', name: 'Break fast' }, { id: 'c', name: 'Champagne' }, { id: 's', name: 'Smoothies' }];
const it = (name, cat, desc = '') => ({ id: name, name, cat, desc });
const list = index({ cats, items: [it('SPANISH OMELETTE', 'b'), it('CHAPATI OMOLETTE', 'b'), it('MOET', 'c'), it('MANGO PINEAPLE MOOTHIE', 's'), it('CAFÉ LATTE', 'b', 'with milk'), it('Water', 'b')] });
const names = (q) => search(list, q).map((e) => e.it.name);

test('search forgives spelling and accents', () => {
  assert.deepEqual(names('omelette'), ['SPANISH OMELETTE', 'CHAPATI OMOLETTE']);
  assert.deepEqual(names('omlete'), ['SPANISH OMELETTE', 'CHAPATI OMOLETTE']);
  assert.deepEqual(names('cafe'), ['CAFÉ LATTE']);
  assert.deepEqual(names('watr'), ['Water']);
});
test('a short exact word does not bring in lookalikes', () => assert.deepEqual(names('moet'), ['MOET']));
test('section names count, and nonsense finds nothing', () => {
  assert.deepEqual(names('smoothies mango'), ['MANGO PINEAPLE MOOTHIE']);
  assert.deepEqual(names('zzzz'), []);
  assert.deepEqual(names('  '), []);
});
