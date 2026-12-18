import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addItem, changeQty, cartCount, knownTotal, buildOrderMessage } from './cart.ts';

test('addItem soma quantidade do mesmo prato', () => {
  let items = addItem([], { id: 'churrasco', name: 'Churrasco brasileiro' });
  items = addItem(items, { id: 'churrasco', name: 'Churrasco brasileiro' });
  assert.equal(items.length, 1);
  assert.equal(cartCount(items), 2);
});

test('changeQty remove ao zerar', () => {
  const items = addItem([], { id: 'ceia', name: 'Ceia de Natal', price: 89 });
  assert.equal(changeQty(items, 'ceia', -1).length, 0);
});

test('knownTotal soma só itens com preço publicado', () => {
  const items = [
    { id: 'ceia', name: 'Ceia de Natal', price: 89, qty: 1 },
    { id: 'salmao', name: 'Salmão grelhado', qty: 3 },
  ];
  assert.equal(knownTotal(items), 89);
});

test('mensagem do pedido leva itens, nome e endereço', () => {
  const msg = buildOrderMessage(
    [{ id: 'ceia', name: 'Ceia de Natal', price: 89, qty: 1 }],
    'Maria',
    'Dublin 8',
    'Sem cebola',
  );
  assert.match(msg, /1x Ceia de Natal \(€89\)/);
  assert.match(msg, /Nome: Maria/);
  assert.match(msg, /Dublin 8/);
});
