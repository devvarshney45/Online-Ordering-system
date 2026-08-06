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

  // 2. Create Branch
  const branch = await prisma.branch.upsert({
    where: {
      tenantId_code: {
        tenantId: tenant.id,
        code: 'DT-001',
      },
    },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Downtown Flagship Branch',
      code: 'DT-001',
      address: '100 Main Street, Suite 500, Metro City',
      phone: '+1-555-019-2834',
      status: RecordStatus.ACTIVE,
    },
  });

  console.info(`✅ Branch created: ${branch.name} (${branch.id})`);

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
      branchId: branch.id,
    },
    {
      email: 'kitchen@demogourmet.com',
      firstName: 'Kevin',
      lastName: 'Chef',
      role: UserRole.KITCHEN_STAFF,
      branchId: branch.id,
    },
    {
      email: 'driver@demogourmet.com',
      firstName: 'David',
      lastName: 'Driver',
      role: UserRole.DELIVERY_DRIVER,
      branchId: branch.id,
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
      update: {},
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

  // 4. Create Menu Categories & Items
  const categoryBurgers = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Gourmet Burgers',
      description: 'Handcrafted artisan beef and veggie burgers',
      displayOrder: 1,
    },
  });

  const categoryDrinks = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Beverages',
      description: 'Refreshing cold drinks and fresh juices',
      displayOrder: 2,
    },
  });

  // Menu Item 1: Truffle Cheeseburger
  const burgerItem = await prisma.menuItem.create({
    data: {
      tenantId: tenant.id,
      categoryId: categoryBurgers.id,
      name: 'Truffle Bacon Cheeseburger',
      description: 'Prime Angus beef patty, aged cheddar, truffle mayo, and crispy bacon',
      price: 14.99,
      isAvailable: true,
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
          {
            name: 'Extra Toppings',
            minSelect: 0,
            maxSelect: 3,
            isRequired: false,
            options: {
              create: [
                { name: 'Extra Bacon', additionalPrice: 2.0 },
                { name: 'Caramelized Onions', additionalPrice: 1.0 },
                { name: 'Avocado Slices', additionalPrice: 2.5 },
              ],
            },
          },
        ],
      },
    },
  });

  // Menu Item 2: Craft Lemonade
  await prisma.menuItem.create({
    data: {
      tenantId: tenant.id,
      categoryId: categoryDrinks.id,
      name: 'Artisan Mint Lemonade',
      description: 'Freshly squeezed lemons infused with organic mint leaves',
      price: 4.5,
      isAvailable: true,
    },
  });

  console.info(`🍔 Menu seeded: Category '${categoryBurgers.name}', Item '${burgerItem.name}'`);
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
