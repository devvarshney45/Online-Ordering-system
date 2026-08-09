import { PrismaClient, UserRole, RecordStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.info('🌱 Seeding database...');

  // 1. Create Demo Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'demo-gourmet' },
    update: {},
    create: {
      name: 'Demo Gourmet Kitchen',
      slug: 'demo-gourmet',
      status: RecordStatus.ACTIVE,
    },
  });

  console.info(`✅ Tenant created: ${tenant.name} (${tenant.id})`);

  // 2. Create 5 Branches for Multi-Branch support
  const branchesData = [
    {
      code: 'DT-001',
      name: 'Downtown Flagship Branch',
      address: '100 Main Street, Suite 500, Metro City',
      phone: '+1-555-019-2834',
      openingTime: '08:00',
      closingTime: '23:00',
    },
    {
      code: 'UP-002',
      name: 'Uptown Gourmet Lounge',
      address: '450 Park Avenue, Uptown Metro',
      phone: '+1-555-019-5678',
      openingTime: '09:00',
      closingTime: '22:30',
    },
    {
      code: 'WS-003',
      name: 'Westside Express Kitchen',
      address: '789 Sunset Boulevard, Westside',
      phone: '+1-555-019-9012',
      openingTime: '10:00',
      closingTime: '22:00',
    },
    {
      code: 'ES-004',
      name: 'Eastside Delivery Hub',
      address: '22 East Harbor Drive, Eastside District',
      phone: '+1-555-019-3344',
      openingTime: '11:00',
      closingTime: '23:30',
    },
    {
      code: 'NS-005',
      name: 'Northshore Bistro',
      address: '12 Northshore Plaza, Northside',
      phone: '+1-555-019-7788',
      openingTime: '07:30',
      closingTime: '21:30',
    },
  ];

  const branches = [];
  for (const b of branchesData) {
    const branch = await prisma.branch.upsert({
      where: {
        tenantId_code: {
          tenantId: tenant.id,
          code: b.code,
        },
      },
      update: {
        name: b.name,
        address: b.address,
        phone: b.phone,
        status: RecordStatus.ACTIVE,
      },
      create: {
        tenantId: tenant.id,
        name: b.name,
        code: b.code,
        address: b.address,
        phone: b.phone,
        status: RecordStatus.ACTIVE,
      },
    });
    branches.push(branch);
    console.info(`✅ Branch created: ${branch.name} (${branch.id})`);
  }

  const primaryBranch = branches[0];

  // 3. Create Seed Users
  const defaultPasswordHash = await bcrypt.hash('Password123!', 10);

  const usersData = [
    {
      email: 'admin@demogourmet.com',
      firstName: 'Alice',
      lastName: 'Administrator',
      role: UserRole.TENANT_ADMIN,
    },
    {
      email: 'manager@demogourmet.com',
      firstName: 'Bob',
      lastName: 'Manager',
      role: UserRole.BRANCH_MANAGER,
      branchId: primaryBranch.id,
    },
    {
      email: 'kitchen@demogourmet.com',
      firstName: 'Kevin',
      lastName: 'Chef',
      role: UserRole.KITCHEN_STAFF,
      branchId: primaryBranch.id,
    },
    {
      email: 'driver@demogourmet.com',
      firstName: 'David',
      lastName: 'Driver',
      role: UserRole.DELIVERY_DRIVER,
      branchId: primaryBranch.id,
    },
    {
      email: 'customer@demogourmet.com',
      firstName: 'Charlie',
      lastName: 'Customer',
      role: UserRole.CUSTOMER,
    },
  ];

  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: u.email,
        },
      },
      update: {
        role: u.role,
        passwordHash: defaultPasswordHash,
      },
      create: {
        tenantId: tenant.id,
        email: u.email,
        passwordHash: defaultPasswordHash,
        firstName: u.firstName,
        lastName: u.lastName,
        role: u.role,
        branchId: u.branchId || null,
        status: RecordStatus.ACTIVE,
      },
    });

    if (u.role === UserRole.CUSTOMER) {
      await prisma.customerProfile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          tenantId: tenant.id,
          userId: user.id,
          phone: '+1-555-987-6543',
          loyaltyPoints: 150,
        },
      });
    }

    console.info(`👤 User created: ${user.email} [${user.role}]`);
  }

  // 4. Create Menu Categories
  const categoriesDef = [
    {
      name: 'Gourmet Burgers',
      description: 'Handcrafted artisan beef, chicken, and plant-based burgers',
      displayOrder: 1,
    },
    {
      name: 'Woodfired Pizzas',
      description: 'Authentic Neapolitan sourdough pizzas baked at 900°F',
      displayOrder: 2,
    },
    {
      name: 'Artisan Sides',
      description: 'Freshly made accompaniments, fries, and salads',
      displayOrder: 3,
    },
    {
      name: 'Beverages',
      description: 'Refreshing cold craft beverages and organic lemonades',
      displayOrder: 4,
    },
  ];

  const categories = [];
  for (const catData of categoriesDef) {
    const existingCat = await prisma.menuCategory.findFirst({
      where: { tenantId: tenant.id, name: catData.name },
    });
    if (existingCat) {
      categories.push(existingCat);
    } else {
      const cat = await prisma.menuCategory.create({
        data: {
          tenantId: tenant.id,
          ...catData,
        },
      });
      categories.push(cat);
    }
  }

  console.info(`📁 ${categories.length} Categories ready.`);

  // 5. Create Menu Items with Option Groups
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  const items = [
    // Burgers
    {
      categoryId: categoryMap.get('Gourmet Burgers')!,
      sku: 'BURGER-001',
      name: 'Truffle Bacon Cheeseburger',
      description: 'Prime Angus beef patty, aged cheddar, truffle mayo, and crispy bacon',
      price: 14.99,
      prepTimeMinutes: 15,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      optionGroups: {
        create: [
          {
            name: 'Cheese Selection',
            minSelect: 1,
            maxSelect: 1,
            isRequired: true,
            options: {
              create: [
                { name: 'Aged Cheddar', additionalPrice: 0.0 },
                { name: 'Swiss Cheese', additionalPrice: 1.0 },
                { name: 'Blue Cheese', additionalPrice: 1.5 },
              ],
            },
          },
        ],
      },
    },
    {
      categoryId: categoryMap.get('Gourmet Burgers')!,
      sku: 'BURGER-002',
      name: 'Beyond Meat Avocado Burger',
      description: 'Plant-based Beyond patty, fresh avocado, vegan aioli, lettuce, and tomato',
      price: 15.49,
      prepTimeMinutes: 12,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: false,
    },
    {
      categoryId: categoryMap.get('Gourmet Burgers')!,
      sku: 'BURGER-003',
      name: 'Double Smash Cheeseburger',
      description:
        'Two smashed grass-fed beef patties, double American cheese, pickles, and secret sauce',
      price: 13.99,
      prepTimeMinutes: 10,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
    },
    // Pizzas
    {
      categoryId: categoryMap.get('Woodfired Pizzas')!,
      sku: 'PIZZA-001',
      name: 'Margherita Supreme Pizza',
      description:
        'San Marzano tomato sauce, fresh mozzarella, organic basil, and extra virgin olive oil',
      price: 16.99,
      prepTimeMinutes: 18,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: false,
      optionGroups: {
        create: [
          {
            name: 'Crust Preference',
            minSelect: 1,
            maxSelect: 1,
            isRequired: true,
            options: {
              create: [
                { name: 'Traditional Sourdough Crust', additionalPrice: 0.0 },
                { name: 'Cauliflower Gluten-Free Crust', additionalPrice: 3.5 },
              ],
            },
          },
        ],
      },
    },
    {
      categoryId: categoryMap.get('Woodfired Pizzas')!,
      sku: 'PIZZA-002',
      name: 'Spicy Pepperoni & Honey Pizza',
      description:
        'Artisan pepperoni, fresh mozzarella, crushed red pepper, drizzled with hot honey',
      price: 18.99,
      prepTimeMinutes: 18,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
    },
    {
      categoryId: categoryMap.get('Woodfired Pizzas')!,
      sku: 'PIZZA-003',
      name: 'Truffle Wild Mushroom Pizza',
      description:
        'Roasted shiitake & cremini mushrooms, fontina cheese, truffle cream, and fresh thyme',
      price: 19.49,
      prepTimeMinutes: 20,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: false,
    },
    // Sides
    {
      categoryId: categoryMap.get('Artisan Sides')!,
      sku: 'SIDE-001',
      name: 'Parmesan Truffle Fries',
      description:
        'Hand-cut russet potatoes tossed with white truffle oil, grated parmesan, and parsley',
      price: 6.99,
      prepTimeMinutes: 8,
      isVegetarian: true,
      isVegan: false,
      isGlutenFree: true,
    },
    {
      categoryId: categoryMap.get('Artisan Sides')!,
      sku: 'SIDE-002',
      name: 'Crispy Buffalo Wings (8pcs)',
      description:
        'Jumbo chicken wings tossed in signature house buffalo sauce, served with blue cheese dip',
      price: 11.99,
      prepTimeMinutes: 12,
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: true,
    },
    {
      categoryId: categoryMap.get('Artisan Sides')!,
      sku: 'SIDE-003',
      name: 'Loaded Sweet Potato Wedges',
      description: 'Crispy sweet potato wedges with smoked paprika aioli',
      price: 7.49,
      prepTimeMinutes: 8,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
    },
    {
      categoryId: categoryMap.get('Artisan Sides')!,
      sku: 'SIDE-004',
      name: 'Organic Garden Green Salad',
      description:
        'Baby arugula, cherry tomatoes, cucumbers, sliced radish, with lemon vinaigrette',
      price: 8.99,
      prepTimeMinutes: 6,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
    },
    // Drinks
    {
      categoryId: categoryMap.get('Beverages')!,
      sku: 'DRINK-001',
      name: 'Artisan Mint Lemonade',
      description: 'Freshly squeezed lemons infused with fresh organic mint leaves',
      price: 4.5,
      prepTimeMinutes: 3,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
    },
    {
      categoryId: categoryMap.get('Beverages')!,
      sku: 'DRINK-002',
      name: 'Cold Brew Iced Coffee',
      description:
        '18-hour steep single-origin Ethiopian cold brew coffee over artisanal ice cubes',
      price: 5.25,
      prepTimeMinutes: 2,
      isVegetarian: true,
      isVegan: true,
      isGlutenFree: true,
    },
  ];

  for (const itemData of items) {
    const existingItem = await prisma.menuItem.findFirst({
      where: { tenantId: tenant.id, sku: itemData.sku },
    });
    if (!existingItem) {
      await prisma.menuItem.create({
        data: {
          tenantId: tenant.id,
          branchId: primaryBranch.id,
          ...itemData,
        },
      });
    }
  }

  console.info(`🍕 Menu items created across branches!`);

  // 6. Create Table QR Codes
  const qrCodesData = [
    {
      code: 'TABLE-01',
      tableNumber: '1',
      label: 'Table 1 - Main Dining',
      branchId: branches[0].id,
    },
    {
      code: 'TABLE-02',
      tableNumber: '2',
      label: 'Table 2 - Window View',
      branchId: branches[0].id,
    },
    { code: 'TABLE-03', tableNumber: '3', label: 'Table 3 - VIP Booth', branchId: branches[1].id },
    {
      code: 'TABLE-04',
      tableNumber: '4',
      label: 'Table 4 - Patio Terrace',
      branchId: branches[2].id,
    },
  ];

  for (const q of qrCodesData) {
    await prisma.qrCode.upsert({
      where: { code: q.code },
      update: {
        label: q.label,
        tableNumber: q.tableNumber,
        branchId: q.branchId,
        isActive: true,
      },
      create: {
        tenantId: tenant.id,
        branchId: q.branchId,
        code: q.code,
        label: q.label,
        tableNumber: q.tableNumber,
        isActive: true,
      },
    });
  }

  console.info(`📱 4 Table QR codes created successfully!`);
  console.info('✨ Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
