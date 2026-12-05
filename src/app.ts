import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';

import { InventoryError, MAX_STOCK } from './inventory.js';
import type { Inventory, NewOrder, NewProduct } from './inventory.js';

const uuid = { type: 'string', format: 'uuid' };
const stock = { type: 'integer', minimum: 0, maximum: MAX_STOCK };
const units = { ...stock, minimum: 1 };
const sku = { type: 'string', minLength: 1, maxLength: 48, pattern: '^[A-Za-z0-9][A-Za-z0-9._-]*$' };
const name = { type: 'string', maxLength: 120, pattern: '^[^\\u0000]*[^\\s\\u0000][^\\u0000]*$' };

function object(properties: Record<string, object>) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
}

const errorSchema = object({ code: { type: 'string' }, message: { type: 'string' } });
const productSchema = object({ id: uuid, sku, name, stock });
const orderSchema = object({ id: uuid, productId: uuid, quantity: units, createdAt: { type: 'string', format: 'date-time' } });
const idParams = object({ id: uuid });
const responseErrors = { 400: errorSchema, 404: errorSchema, 409: errorSchema, 500: errorSchema };

export async function buildApp(inventory: Inventory, logger = false) {
  const app = Fastify({
    logger,
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof InventoryError) {
      return reply.code(error.status).send({ code: error.code, message: error.message });
    }
    if (error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number' &&
        error.statusCode >= 400 && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ code: 'INVALID_REQUEST', message: error.message });
    }
    request.log.error({ err: error }, 'Falha ao processar a requisição');
    return reply.code(500).send({ code: 'INTERNAL_ERROR', message: 'Não foi possível concluir a operação.' });
  });
  app.setNotFoundHandler((_request, reply) => {
    return reply.code(404).send({ code: 'ROUTE_NOT_FOUND', message: 'Rota não encontrada.' });
  });

  await app.register(swagger, { openapi: { info: { title: 'Controle de Estoque', version: '1.0.0' } } });
  await app.register(swaggerUi, { routePrefix: '/docs' });
  await app.register(fastifyStatic, { root: fileURLToPath(new URL('../public/', import.meta.url)) });

  app.get('/healthz', { schema: { hide: true } }, async () => ({ status: 'ok' }));

  app.post<{ Body: NewProduct }>('/api/products', {
    schema: {
      tags: ['Produtos'], summary: 'Cadastrar produto com estoque inicial',
      body: object({ sku, name, stock }), response: { 201: productSchema, ...responseErrors },
    },
  }, async (request, reply) => reply.code(201).send(await inventory.createProduct(request.body)));

  app.get('/api/products', {
    schema: {
      tags: ['Produtos'], summary: 'Listar produtos',
      response: { 200: { type: 'array', items: productSchema }, 500: errorSchema },
    },
  }, () => inventory.listProducts());

  app.get<{ Params: { id: string } }>('/api/products/:id', {
    schema: {
      tags: ['Produtos'], summary: 'Consultar produto e saldo',
      params: idParams, response: { 200: productSchema, ...responseErrors },
    },
  }, (request) => inventory.getProduct(request.params.id));

  app.post<{ Params: { id: string }; Body: { quantity: number } }>('/api/products/:id/restock', {
    schema: {
      tags: ['Produtos'], summary: 'Adicionar unidades ao saldo',
      params: idParams, body: object({ quantity: units }), response: { 200: productSchema, ...responseErrors },
    },
  }, (request) => inventory.restock(request.params.id, request.body.quantity));

  app.get<{ Params: { id: string } }>('/api/products/:id/orders', {
    schema: {
      tags: ['Pedidos'], summary: 'Consultar pedidos do produto',
      params: idParams, response: { 200: { type: 'array', items: orderSchema }, ...responseErrors },
    },
  }, (request) => inventory.listOrders(request.params.id));

  app.post<{ Body: NewOrder }>('/api/orders', {
    schema: {
      tags: ['Pedidos'], summary: 'Registrar compra e baixar estoque na mesma transação',
      body: object({ productId: uuid, quantity: units }),
      response: { 201: object({ order: orderSchema, remainingStock: stock }), ...responseErrors },
    },
  }, async (request, reply) => reply.code(201).send(await inventory.purchase(request.body)));

  return app;
}
