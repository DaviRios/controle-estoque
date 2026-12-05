import type { Pool, PoolClient } from 'pg';

import { transaction } from './db.js';

export const MAX_STOCK = 2_147_483_647;

export interface Product {
  id: string;
  sku: string;
  name: string;
  stock: number;
}

interface Order {
  id: string;
  productId: string;
  quantity: number;
  createdAt: Date;
}

export type NewProduct = Omit<Product, 'id'>;
export type NewOrder = Pick<Order, 'productId' | 'quantity'>;

export interface Inventory {
  createProduct(product: NewProduct): Promise<Product>;
  getProduct(productId: string): Promise<Product>;
  listProducts(): Promise<Product[]>;
  restock(productId: string, quantity: number): Promise<Product>;
  purchase(order: NewOrder): Promise<{ order: Order; remainingStock: number }>;
  listOrders(productId: string): Promise<Order[]>;
}

export class InventoryError extends Error {
  constructor(public readonly status: 404 | 409, public readonly code: string, message: string) {
    super(message);
  }
}

async function getProduct(db: Pool | PoolClient, productId: string) {
  const { rows: [product] } = await db.query<Product>(
    'SELECT id, sku, name, stock FROM products WHERE id = $1', [productId],
  );
  if (!product) throw new InventoryError(404, 'PRODUCT_NOT_FOUND', 'Produto não encontrado.');
  return product;
}

const orderColumns = 'id, product_id AS "productId", quantity, created_at AS "createdAt"';

export class PostgresInventory implements Inventory {
  constructor(private readonly pool: Pool) {}

  async createProduct({ sku, name, stock }: NewProduct) {
    const { rows: [product] } = await this.pool.query<Product>(`
      INSERT INTO products (sku, name, stock) VALUES ($1, $2, $3)
      ON CONFLICT (sku) DO NOTHING
      RETURNING id, sku, name, stock
    `, [sku, name.trim(), stock]);
    if (!product) throw new InventoryError(409, 'SKU_ALREADY_EXISTS', 'Este SKU já existe.');
    return product;
  }

  getProduct(productId: string) {
    return getProduct(this.pool, productId);
  }

  async listProducts() {
    const { rows } = await this.pool.query<Product>('SELECT id, sku, name, stock FROM products ORDER BY name, sku');
    return rows;
  }

  async restock(productId: string, quantity: number) {
    const { rows: [product] } = await this.pool.query<Product>(`
      UPDATE products SET stock = stock + $2
      WHERE id = $1 AND stock <= $3
      RETURNING id, sku, name, stock
    `, [productId, quantity, MAX_STOCK - quantity]);
    if (product) return product;

    await this.getProduct(productId);
    throw new InventoryError(409, 'STOCK_LIMIT', 'A reposição excede o limite do estoque.');
  }

  purchase({ productId, quantity }: NewOrder) {
    return transaction(this.pool, async (client) => {
      const { rows: [product] } = await client.query<{ stock: number }>(`
        UPDATE products
        SET stock = stock - $2
        WHERE id = $1 AND stock >= $2
        RETURNING stock
      `, [productId, quantity]);

      if (!product) {
        await getProduct(client, productId);
        throw new InventoryError(409, 'INSUFFICIENT_STOCK', 'Estoque insuficiente.');
      }

      const { rows: [order] } = await client.query<Order>(`
        INSERT INTO orders (product_id, quantity) VALUES ($1, $2)
        RETURNING ${orderColumns}
      `, [productId, quantity]);

      return { order, remainingStock: product.stock };
    });
  }

  async listOrders(productId: string) {
    await this.getProduct(productId);
    const { rows } = await this.pool.query<Order>(`
      SELECT ${orderColumns} FROM orders
      WHERE product_id = $1 ORDER BY created_at DESC, id DESC
    `, [productId]);
    return rows;
  }
}
