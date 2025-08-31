import * as dotenv from 'dotenv';

// Load .env.test if it exists, otherwise fallback to .env
dotenv.config({ path: '.env' });  // ✅ load root .env
