import { createPool, migrate } from './db.js';

const pool = createPool();
try {
  await migrate(pool);
  console.log('Migrações atualizadas.');
} finally {
  await pool.end();
}
