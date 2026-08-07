import { readFileSync } from 'fs';
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Use the pg package bundled inside @prisma/client internals
const { Client } = require(join(__dirname, '../../node_modules/@prisma/client/runtime/library.js').replace('library.js', '').replace('runtime/', '') + '../../node_modules/pg');

const DATABASE_URL = 'postgresql://neondb_owner:npg_Larvx7sRKA0k@ep-icy-violet-amf57839.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require';

const migrations = [
  join(__dirname, 'prisma/migrations/20260806000000_init/migration.sql'),
  join(__dirname, 'prisma/migrations/20260807070153_add_scheduled_at_and_coupons/migration.sql'),
  join(__dirname, 'prisma/migrations/20260807083145_add_qr_codes/migration.sql'),
];

const client = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function run() {
  await client.connect();
  console.log('✅ Connected to Neon');
  for (const file of migrations) {
    const sql = readFileSync(file, 'utf8');
    console.log(`\n▶ Running: ${file.split('/').slice(-2).join('/')}`);
    try {
      await client.query(sql);
      console.log('  ✅ Done');
    } catch (e) {
      if (e.message.includes('already exists') || e.code === '42P07' || e.code === '42710') {
        console.log('  ⚠️  Already exists, skipping:', e.message.split('\n')[0]);
      } else {
        console.error('  ❌ Error:', e.message);
      }
    }
  }
  await client.end();
  console.log('\n✅ All migrations complete!');
}

run().catch(console.error);
