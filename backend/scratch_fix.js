import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
dotenv.config();

const client = postgres(process.env.DATABASE_URL);

async function fixRoles() {
  try {
    console.log('Updating user roles...');
    await client`UPDATE "users" SET "role" = 'employee' WHERE "role" = 'user';`;
    await client`UPDATE "employees" SET "role" = 'employee' WHERE "role" = 'user';`;
    console.log('Success!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

fixRoles();
