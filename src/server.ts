import { buildApp } from './app.js';
import { createPool, migrate } from './db.js';
import { PostgresInventory } from './inventory.js';

const pool = createPool();
const app = await buildApp(new PostgresInventory(pool), true);

pool.on('error', (err) => app.log.error({ err }, 'Conexão ociosa com o PostgreSQL falhou'));
app.addHook('onClose', () => pool.end());

try {
  await migrate(pool);
  await app.listen({ port: Number(process.env.PORT ?? 3000), host: process.env.HOST ?? '127.0.0.1' });
  process.once('SIGINT', () => void app.close());
  process.once('SIGTERM', () => void app.close());
} catch (err) {
  app.log.error({ err }, 'Falha ao iniciar a API');
  await app.close();
  process.exitCode = 1;
}
