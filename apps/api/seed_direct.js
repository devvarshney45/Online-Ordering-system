const { Client } = require('/tmp/pginstall/node_modules/pg');
const bcrypt = require('/Users/store/Online-Ordering-system/node_modules/bcryptjs');

const DATABASE_URL =
  'postgresql://neondb_owner:npg_Larvx7sRKA0k@ep-icy-violet-amf57839.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require';

async function seed() {
  const client = new Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  console.log('✅ Connected to Neon DB for seeding');

  // 1. Tenant
  const tenantRes = await client.query(`
    INSERT INTO tenants (id, name, slug, status, "createdAt", "updatedAt")
    VALUES ('demo-gourmet', 'Demo Gourmet Kitchen', 'demo-gourmet', 'ACTIVE', NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, slug = EXCLUDED.slug
    RETURNING id;
  `);
  const tenantId = 'demo-gourmet';
  console.log('✅ Tenant ready:', tenantId);

  // 2. Branches
  const branches = [
    {
      id: 'b1111111-1111-1111-1111-111111111111',
      code: 'DT-001',
      name: 'Downtown Flagship Branch',
      address: '100 Main Street, Suite 500, Metro City',
      phone: '+1-555-019-2834',
    },
    {
      id: 'b2222222-2222-2222-2222-222222222222',
      code: 'UP-002',
      name: 'Uptown Gourmet Lounge',
      address: '450 Park Avenue, Uptown Metro',
      phone: '+1-555-019-5678',
    },
    {
      id: 'b3333333-3333-3333-3333-333333333333',
      code: 'WS-003',
      name: 'Westside Express Kitchen',
      address: '789 Sunset Boulevard, Westside',
      phone: '+1-555-019-9012',
    },
  ];

  for (const b of branches) {
    await client.query(
      `
      INSERT INTO branches (id, "tenantId", code, name, address, phone, status, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE', NOW(), NOW())
      ON CONFLICT ("tenantId", code) DO UPDATE SET name = EXCLUDED.name, address = EXCLUDED.address, phone = EXCLUDED.phone;
    `,
      [b.id, tenantId, b.code, b.name, b.address, b.phone],
    );
    console.log(`✅ Branch ready: ${b.name}`);
  }

  // 3. Users
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const users = [
    {
      id: 'u1111111-1111-1111-1111-111111111111',
      email: 'admin@demogourmet.com',
      role: 'TENANT_ADMIN',
      firstName: 'Alice',
      lastName: 'Admin',
      branchId: null,
    },
    {
      id: 'u2222222-2222-2222-2222-222222222222',
      email: 'manager@demogourmet.com',
      role: 'BRANCH_MANAGER',
      firstName: 'Bob',
      lastName: 'Manager',
      branchId: branches[0].id,
    },
    {
      id: 'u3333333-3333-3333-3333-333333333333',
      email: 'kitchen@demogourmet.com',
      role: 'KITCHEN_STAFF',
      firstName: 'Kevin',
      lastName: 'Chef',
      branchId: branches[0].id,
    },
    {
      id: 'u4444444-4444-4444-4444-444444444444',
      email: 'driver@demogourmet.com',
      role: 'DELIVERY_DRIVER',
      firstName: 'David',
      lastName: 'Driver',
      branchId: branches[0].id,
    },
    {
      id: 'u5555555-5555-5555-5555-555555555555',
      email: 'customer@demogourmet.com',
      role: 'CUSTOMER',
      firstName: 'Charlie',
      lastName: 'Customer',
      branchId: null,
    },
  ];

  for (const u of users) {
    await client.query(
      `
      INSERT INTO users (id, "tenantId", "branchId", email, "passwordHash", "firstName", "lastName", role, status, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::"UserRole", 'ACTIVE', NOW(), NOW())
      ON CONFLICT ("tenantId", email) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", role = EXCLUDED.role;
    `,
      [u.id, tenantId, u.branchId, u.email, passwordHash, u.firstName, u.lastName, u.role],
    );
    console.log(`👤 User ready: ${u.email} [${u.role}]`);
  }

  // 4. Categories
  const categories = [
    {
      id: 'c1111111-1111-1111-1111-111111111111',
      name: 'Gourmet Burgers',
      desc: 'Handcrafted artisan beef, chicken, and plant-based burgers',
      order: 1,
    },
    {
      id: 'c2222222-2222-2222-2222-222222222222',
      name: 'Woodfired Pizzas',
      desc: 'Authentic Neapolitan sourdough pizzas baked at 900°F',
      order: 2,
    },
    {
      id: 'c3333333-3333-3333-3333-333333333333',
      name: 'Artisan Sides',
      desc: 'Freshly made accompaniments, fries, and salads',
      order: 3,
    },
    {
      id: 'c4444444-4444-4444-4444-444444444444',
      name: 'Beverages',
      desc: 'Refreshing cold craft beverages and organic lemonades',
      order: 4,
    },
  ];

  for (const c of categories) {
    await client.query(
      `
      INSERT INTO menu_categories (id, "tenantId", name, description, "displayOrder", status, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, 'ACTIVE', NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;
    `,
      [c.id, tenantId, c.name, c.desc, c.order],
    );
  }
  console.log('📁 Categories ready');

  // 5. Menu Items
  const items = [
    {
      id: 'm1111111-1111-1111-1111-111111111111',
      catId: categories[0].id,
      sku: 'BURGER-001',
      name: 'Truffle Bacon Cheeseburger',
      desc: 'Prime Angus beef patty, aged cheddar, truffle mayo, and crispy bacon',
      price: 14.99,
      veg: false,
      vegan: false,
      gf: false,
    },
    {
      id: 'm2222222-2222-2222-2222-222222222222',
      catId: categories[0].id,
      sku: 'BURGER-002',
      name: 'Beyond Meat Avocado Burger',
      desc: 'Plant-based Beyond patty, fresh avocado, vegan aioli, lettuce, and tomato',
      price: 15.49,
      veg: true,
      vegan: true,
      gf: false,
    },
    {
      id: 'm3333333-3333-3333-3333-333333333333',
      catId: categories[0].id,
      sku: 'BURGER-003',
      name: 'Double Smash Cheeseburger',
      desc: 'Two smashed grass-fed beef patties, double American cheese, pickles, and secret sauce',
      price: 13.99,
      veg: false,
      vegan: false,
      gf: false,
    },
    {
      id: 'm4444444-4444-4444-4444-444444444444',
      catId: categories[1].id,
      sku: 'PIZZA-001',
      name: 'Margherita Supreme Pizza',
      desc: 'San Marzano tomato sauce, fresh mozzarella, organic basil, and extra virgin olive oil',
      price: 16.99,
      veg: true,
      vegan: false,
      gf: false,
    },
    {
      id: 'm5555555-5555-5555-5555-555555555555',
      catId: categories[1].id,
      sku: 'PIZZA-002',
      name: 'Spicy Pepperoni & Honey Pizza',
      desc: 'Artisan pepperoni, fresh mozzarella, crushed red pepper, drizzled with hot honey',
      price: 18.99,
      veg: false,
      vegan: false,
      gf: false,
    },
    {
      id: 'm6666666-6666-6666-6666-666666666666',
      catId: categories[2].id,
      sku: 'SIDE-001',
      name: 'Parmesan Truffle Fries',
      desc: 'Hand-cut russet potatoes tossed with white truffle oil, grated parmesan, and parsley',
      price: 6.99,
      veg: true,
      vegan: false,
      gf: true,
    },
    {
      id: 'm7777777-7777-7777-7777-777777777777',
      catId: categories[2].id,
      sku: 'SIDE-002',
      name: 'Crispy Buffalo Wings (8pcs)',
      desc: 'Jumbo chicken wings tossed in signature house buffalo sauce',
      price: 11.99,
      veg: false,
      vegan: false,
      gf: true,
    },
    {
      id: 'm8888888-8888-8888-8888-888888888888',
      catId: categories[3].id,
      sku: 'DRINK-001',
      name: 'Artisan Mint Lemonade',
      desc: 'Freshly squeezed lemons infused with fresh organic mint leaves',
      price: 4.5,
      veg: true,
      vegan: true,
      gf: true,
    },
  ];

  for (const item of items) {
    await client.query(
      `
      INSERT INTO menu_items (id, "tenantId", "branchId", "categoryId", sku, name, description, price, "isVegetarian", "isVegan", "isGlutenFree", status, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ACTIVE', NOW(), NOW())
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, price = EXCLUDED.price;
    `,
      [
        item.id,
        tenantId,
        branches[0].id,
        item.catId,
        item.sku,
        item.name,
        item.desc,
        item.price,
        item.veg,
        item.vegan,
        item.gf,
      ],
    );
  }
  console.log('🍕 Menu items ready');

  // 6. QR Codes
  const qrCodes = [
    {
      id: 'q1111111-1111-1111-1111-111111111111',
      code: 'TABLE-01',
      tableNumber: '1',
      label: 'Table 1 - Main Dining',
      branchId: branches[0].id,
    },
    {
      id: 'q2222222-2222-2222-2222-222222222222',
      code: 'TABLE-02',
      tableNumber: '2',
      label: 'Table 2 - Window View',
      branchId: branches[0].id,
    },
    {
      id: 'q3333333-3333-3333-3333-333333333333',
      code: 'TABLE-03',
      tableNumber: '3',
      label: 'Table 3 - VIP Booth',
      branchId: branches[1].id,
    },
    {
      id: 'q4444444-4444-4444-4444-444444444444',
      code: 'TABLE-04',
      tableNumber: '4',
      label: 'Table 4 - Patio Terrace',
      branchId: branches[2].id,
    },
  ];

  for (const q of qrCodes) {
    await client.query(
      `
      INSERT INTO qr_codes (id, "tenantId", "branchId", code, label, "tableNumber", "isActive", status, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, true, 'ACTIVE', NOW(), NOW())
      ON CONFLICT (code) DO UPDATE SET label = EXCLUDED.label, "tableNumber" = EXCLUDED."tableNumber";
    `,
      [q.id, tenantId, q.branchId, q.code, q.label, q.tableNumber],
    );
  }
  console.log('📱 QR codes ready');

  await client.end();
  console.log('🎉 Direct DB Seeding Complete!');
}

seed().catch((e) => {
  console.error('❌ Direct seed failed:', e);
  process.exit(1);
});
