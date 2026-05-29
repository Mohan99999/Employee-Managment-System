import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
dotenv.config();

const client = postgres(process.env.DATABASE_URL);

async function checkInvitations() {
  try {
    const res = await client`SELECT * FROM user_invitations ORDER BY id DESC LIMIT 1`;
    console.log('Latest Invitation:', res);
    
    const usersRes = await client`SELECT * FROM users ORDER BY id DESC LIMIT 1`;
    console.log('Latest User Created:', usersRes);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

checkInvitations();
