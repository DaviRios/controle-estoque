import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import pg from 'pg';
import type { Pool } from 'pg';

import { buildApp } from '../../src/app.js';
import { migrate } from '../../src/db.js';
import { MAX_STOCK, PostgresInventory } from '../../src/inventory.js';
import type { Product } from '../../src/inventory.js';

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) throw new Error('Defina TEST_DATABASE_URL para executar os testes com PostgreSQL.');

const schema = `test_${randomUUID().replaceAll('-', '')}`;
const admin = new pg.Pool({ connectionString, connectionTimeoutMillis: 5_000 });
let pool: Pool | undefined;
let app: Awaited<ReturnType<typeof buildApp>> | undefined;
let schemaCreated = false;

before(async () => {
  await admin.query(`CREATE SCHEMA ${schema}`);
  schemaCreated = true;
  pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}`, application_name: schema });
  await Promise.all([migrate(pool), migrate(pool)]);
  app = await buildApp(new PostgresInventory(pool));
});

after(async () => {
  try {
    await app?.close();
    await pool?.end();
    if (schemaCreated) await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  } finally {
    await admin.end();
  }
});

function api() {
  assert.ok(app);
  return app;
}

async function createProduct(stock: number, sku = randomUUID()) {
  const response = await api().inject({
    method: 'POST', url: '/api/products', payload: { name: 'iPhone', sku, stock },
  });
  assert.equal(response.statusCode, 201, response.body);
  const product = response.json<Product>();
  assert.equal(product.stock, stock);
  return product;
}

function purchase(productId: string, quantity = 1) {
  return api().inject({ method: 'POST', url: '/api/orders', payload: { productId, quantity } });
}

async function getState(productId: string) {
  const [product, history] = await Promise.all([
    api().inject({ url: `/api/products/${productId}` }),
    api().inject({ url: `/api/products/${productId}/orders` }),
  ]);
  assert.equal(product.statusCode, 200, product.body);
  assert.equal(history.statusCode, 200, history.body);
  return { stock: product.json<Product>().stock, orders: history.json() };
}

async function waitForPurchasesToContestTheRow() {
  const stopAt = Date.now() + 5_000;
  while (Date.now() < stopAt) {
    const { rows: [{ waiting }] } = await admin.query<{ waiting: number }>(`
      SELECT count(*)::int AS waiting FROM pg_stat_activity
      WHERE application_name = $1 AND wait_event_type = 'Lock' AND query LIKE '%UPDATE products%'
    `, [schema]);
    if (waiting === 2) return;
    await delay(25);
  }
  assert.fail('As duas transações não chegaram juntas ao UPDATE do mesmo produto.');
}

test('duas transações disputam a última unidade e gravam exatamente um pedido', async () => {
  assert.ok(pool);
  const product = await createProduct(1);
  const blocker = await pool.connect();
  let requests: Promise<PromiseSettledResult<Awaited<ReturnType<typeof purchase>>>[]> | undefined;

  try {
    await blocker.query('BEGIN');
    await blocker.query('SELECT id FROM products WHERE id = $1 FOR UPDATE', [product.id]);
    requests = Promise.allSettled([purchase(product.id), purchase(product.id)]);
    await waitForPurchasesToContestTheRow();
  } finally {
    try {
      await blocker.query('ROLLBACK');
    } finally {
      blocker.release();
      await requests;
    }
  }

  assert.ok(requests);
  const responses = (await requests).map((response) => {
    if (response.status === 'rejected') throw response.reason;
    return response.value;
  });
  assert.deepEqual(responses.map(({ statusCode }) => statusCode).sort(), [201, 409]);
  const success = responses.find(({ statusCode }) => statusCode === 201)!.json();
  const failure = responses.find(({ statusCode }) => statusCode === 409)!.json();
  assert.equal(success.remainingStock, 0);
  assert.equal(success.order.productId, product.id);
  assert.equal(success.order.quantity, 1);
  assert.equal(failure.code, 'INSUFFICIENT_STOCK');
  assert.deepEqual(await getState(product.id), { stock: 0, orders: [success.order] });
});

test('falha ao inserir o pedido reverte a baixa e permite repetir a compra', async () => {
  assert.ok(pool);
  const product = await createProduct(1);
  await pool.query(`ALTER TABLE orders ADD CONSTRAINT reject_test_purchase CHECK (product_id <> '${product.id}')`);

  try {
    const failure = await purchase(product.id);
    assert.equal(failure.statusCode, 500, failure.body);
    assert.deepEqual(await getState(product.id), { stock: 1, orders: [] });
  } finally {
    await pool.query('ALTER TABLE orders DROP CONSTRAINT reject_test_purchase');
  }

  const retry = await purchase(product.id);
  assert.equal(retry.statusCode, 201, retry.body);
  assert.deepEqual(await getState(product.id), { stock: 0, orders: [retry.json().order] });
});

test('compra em quantidade, recusa falta de saldo e aceita reposição', async () => {
  const product = await createProduct(3);
  const first = await purchase(product.id, 2);
  assert.equal(first.statusCode, 201, first.body);
  assert.equal(first.json().remainingStock, 1);
  assert.equal((await purchase(product.id, 2)).statusCode, 409);
  assert.deepEqual(await getState(product.id), { stock: 1, orders: [first.json().order] });

  const restock = await api().inject({
    method: 'POST', url: `/api/products/${product.id}/restock`, payload: { quantity: 2 },
  });
  assert.equal(restock.statusCode, 200, restock.body);
  assert.equal(restock.json().stock, 3);
  assert.equal((await purchase(product.id, 3)).json().remainingStock, 0);
});

test('distingue produto ausente, SKU duplicado e limite de reposição', async () => {
  const product = await createProduct(MAX_STOCK);
  const duplicate = await api().inject({
    method: 'POST', url: '/api/products', payload: { name: 'Outro nome', sku: product.sku, stock: 1 },
  });
  assert.equal(duplicate.statusCode, 409, duplicate.body);
  assert.equal(duplicate.json().code, 'SKU_ALREADY_EXISTS');

  const missing = await purchase(randomUUID());
  assert.equal(missing.statusCode, 404, missing.body);
  assert.equal(missing.json().code, 'PRODUCT_NOT_FOUND');

  const overflow = await api().inject({
    method: 'POST', url: `/api/products/${product.id}/restock`, payload: { quantity: 1 },
  });
  assert.equal(overflow.statusCode, 409, overflow.body);
  assert.equal(overflow.json().code, 'STOCK_LIMIT');
  assert.deepEqual(await getState(product.id), { stock: MAX_STOCK, orders: [] });
});
