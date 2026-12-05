import assert from 'node:assert/strict';
import test from 'node:test';

import { buildApp } from '../../src/app.js';
import { InventoryError } from '../../src/inventory.js';
import type { Inventory } from '../../src/inventory.js';

const productId = '3dc72bf2-c8e5-4d79-a5da-a0034f333334';

function createApp(purchase: Inventory['purchase']) {
  return buildApp({
    purchase,
    createProduct: async () => assert.fail('Cadastro inesperado'),
    getProduct: async () => assert.fail('Consulta inesperada'),
    listProducts: async () => assert.fail('Listagem inesperada'),
    restock: async () => assert.fail('Reposição inesperada'),
    listOrders: async () => assert.fail('Consulta de pedidos inesperada'),
  });
}

test('valida compras antes de chamar o estoque', async (t) => {
  const app = await createApp(async () => assert.fail('Compra inválida chegou ao estoque'));
  t.after(() => app.close());

  for (const payload of [
    { productId, quantity: 0 },
    { productId, quantity: -1 },
    { productId, quantity: 1.25 },
    { productId, quantity: '1' },
    { productId, quantity: 2_147_483_648 },
    { productId, quantity: 1, extra: true },
    { productId: 'inválido', quantity: 1 },
    { productId },
  ]) {
    const response = await app.inject({ method: 'POST', url: '/api/orders', payload });
    assert.equal(response.statusCode, 400, JSON.stringify(payload));
    assert.equal(response.json().code, 'INVALID_REQUEST');
  }
});

test('mapeia estoque insuficiente para 409', async (t) => {
  const app = await createApp(async () => {
    throw new InventoryError(409, 'INSUFFICIENT_STOCK', 'Estoque insuficiente.');
  });
  t.after(() => app.close());

  const response = await app.inject({
    method: 'POST',
    url: '/api/orders',
    payload: { productId, quantity: 1 },
  });
  assert.equal(response.statusCode, 409);
  assert.deepEqual(response.json(), {
    code: 'INSUFFICIENT_STOCK',
    message: 'Estoque insuficiente.',
  });
});

test('rejeita cadastro com nome vazio, caractere nulo, SKU inválido ou estoque negativo', async (t) => {
  const app = await createApp(async () => assert.fail('O cadastro tentou comprar'));
  t.after(() => app.close());

  const valid = { name: 'iPhone', sku: 'IPHONE', stock: 1 };
  for (const fields of [{ name: '   ' }, { name: 'iPhone\0' }, { sku: 'a b' }, { stock: -1 }]) {
    const response = await app.inject({ method: 'POST', url: '/api/products', payload: { ...valid, ...fields } });
    assert.equal(response.statusCode, 400, response.body);
    assert.equal(response.json().code, 'INVALID_REQUEST');
  }
});

test('responde com erro genérico quando o armazenamento falha', async (t) => {
  const app = await createApp(async () => { throw new Error('detalhe interno do banco'); });
  t.after(() => app.close());

  const response = await app.inject({
    method: 'POST',
    url: '/api/orders',
    payload: { productId, quantity: 1 },
  });
  assert.equal(response.statusCode, 500);
  assert.equal(response.json().code, 'INTERNAL_ERROR');
  assert.doesNotMatch(response.body, /detalhe interno/);
});

test('publica o contrato OpenAPI da compra com seus códigos de resposta', async (t) => {
  const app = await createApp(async () => assert.fail('A consulta ao Swagger tentou comprar'));
  t.after(() => app.close());

  const response = await app.inject({ url: '/docs/json' });
  assert.equal(response.statusCode, 200);
  const contract = response.json();
  assert.ok(contract.paths['/api/orders'].post.responses['201']);
  assert.ok(contract.paths['/api/orders'].post.responses['409']);
});
