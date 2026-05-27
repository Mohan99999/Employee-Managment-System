import { db } from '../db/index.js';
import { sql } from 'drizzle-orm';

async function migrate() {
  console.log('Adding resignation_date column to employees table...');
  try {
    await db.execute(sql`ALTER TABLE employees ADD COLUMN IF NOT EXISTS resignation_date TIMESTAMP;`);
    console.log('Migration successful!');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

migrate();
