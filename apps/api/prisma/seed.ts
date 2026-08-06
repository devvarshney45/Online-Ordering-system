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

  // 4. Create 4 Categories
  const categoryBurgers = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Gourmet Burgers',
      description: 'Handcrafted artisan beef, chicken, and plant-based burgers',
      displayOrder: 1,
    },
  });

  const categoryPizzas = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Woodfired Pizzas',
      description: 'Authentic Neapolitan sourdough pizzas baked at 900°F',
      displayOrder: 2,
    },
  });

  const categorySides = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Artisan Sides',
      description: 'Freshly made accompaniments, fries, and salads',
      displayOrder: 3,
    },
  });

  const categoryDrinks = await prisma.menuCategory.create({
    data: {
      tenantId: tenant.id,
      name: 'Beverages',
      description: 'Refreshing cold craft beverages and organic lemonades',
      displayOrder: 4,
    },
  });

  console.info('📁 4 Categories created successfully.');

  // 5. Create 12 Menu Items with Option Groups
  const items = [
    // Burgers (1-3)
    {
      categoryId: categoryBurgers.id,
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
      categoryId: categoryBurgers.id,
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
      categoryId: categoryBurgers.id,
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
    // Pizzas (4-6)
    {
      categoryId: categoryPizzas.id,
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
      categoryId: categoryPizzas.id,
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
      categoryId: categoryPizzas.id,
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
    // Sides (7-10)
    {
      categoryId: categorySides.id,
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
      categoryId: categorySides.id,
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
      categoryId: categorySides.id,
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
      categoryId: categorySides.id,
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
    // Drinks (11-12)
    {
      categoryId: categoryDrinks.id,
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
      categoryId: categoryDrinks.id,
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
    await prisma.menuItem.create({
      data: {
        tenantId: tenant.id,
        branchId: branch.id,
        ...itemData,
      },
    });
  }

  console.info(`🍕 12 Menu items created with option groups!`);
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
