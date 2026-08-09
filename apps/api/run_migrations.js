const { Client } = require('/tmp/pginstall/node_modules/pg');
const fs = require('fs');
const path = require('path');

const DATABASE_URL =
  'postgresql://neondb_owner:npg_Larvx7sRKA0k@ep-icy-violet-amf57839.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require';

const migrations = [
  path.join(__dirname, 'prisma/migrations/20260806000000_init/migration.sql'),
  path.join(
    __dirname,
    'prisma/migrations/20260807070153_add_scheduled_at_and_coupons/migration.sql',
  ),
  path.join(__dirname, 'prisma/migrations/20260807083145_add_qr_codes/migration.sql'),
];

const client = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function run() {
  await client.connect();
  console.log('✅ Connected to Neon DB');

  for (const file of migrations) {
    const sql = fs.readFileSync(file, 'utf8');
    const name = file.split('/').slice(-2).join('/');
    console.log(`\n▶ Running: ${name}`);

    // Split by statement and run each, skipping already-exists errors
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    let ok = 0,
      skip = 0,
      err = 0;

    for (const stmt of statements) {
      try {
        await client.query(stmt);
        ok++;
      } catch (e) {
        if (
          ['42P07', '42710', '42701', '42P16'].includes(e.code) ||
          e.message.includes('already exists')
        ) {
          skip++;
        } else {
          console.error(`  ❌ [${e.code}] ${e.message.split('\n')[0]}`);
          console.error(`     SQL: ${stmt.substring(0, 80)}...`);
          err++;
        }
      }
    }
    console.log(`  ✅ ${ok} ok, ${skip} skipped (already exist), ${err} errors`);
  }

  await client.end();
  console.log('\n🎉 Migration complete!');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
