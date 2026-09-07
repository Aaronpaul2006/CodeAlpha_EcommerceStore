// Override NODE_ENV before loading models to prevent background asynchronous sync operations
const originalEnv = process.env.NODE_ENV;
process.env.NODE_ENV = 'seeding';

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
const { sequelize, User, Category, Product, Order, OrderItem, Cart, CartItem } = require('../models');

// Restore original environment
process.env.NODE_ENV = originalEnv;

/**
 * Database Seeder Script.
 * Truncates existing tables safely, runs transactional creates for seed users, categories, products, and sample invoices.
 */
const seedDatabase = async () => {
  console.log('🔄 Starting database seeding...');
  
  // Explicitly sync schema to ensure tables exist
  console.log('🧬 Synchronizing database schema...');
  await sequelize.sync({ alter: true });

  const t = await sequelize.transaction();

  try {
    // 1. Clear existing data in dependency-respecting order
    console.log('🧹 Clearing existing database records...');
    await OrderItem.destroy({ where: {}, force: true, transaction: t });
    await Order.destroy({ where: {}, force: true, transaction: t });
    await CartItem.destroy({ where: {}, force: true, transaction: t });
    await Cart.destroy({ where: {}, force: true, transaction: t });
    await Product.destroy({ where: {}, force: true, transaction: t });
    await Category.destroy({ where: {}, force: true, transaction: t });
    await User.destroy({ where: {}, force: true, transaction: t });

    // 2. Create Users
    console.log('👤 Seeding user accounts...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@store.com',
      password: 'Admin@123',
      role: 'admin'
    }, { transaction: t });

    const customer = await User.create({
      name: 'Test Customer',
      email: 'customer@test.com',
      password: 'Test@123',
      role: 'customer',
      address: '123 Test Street, Bengaluru, Karnataka - 560001, India',
      phone: '9876543210'
    }, { transaction: t });

    // 3. Create Categories
    console.log('📁 Seeding product categories...');
    const categoriesData = [
      { name: 'Electronics', description: 'Gadgets, devices, and accessories.' },
      { name: 'Clothing', description: 'Fashion apparel and activewear.' },
      { name: 'Books', description: 'Educational, tech, and fiction reads.' },
      { name: 'Home & Kitchen', description: 'Kitchen tools and home decor appliances.' },
      { name: 'Sports', description: 'Athletic gear and outdoor adventure essentials.' }
    ];
    const createdCats = await Category.bulkCreate(categoriesData, { transaction: t, returning: true });

    const catMap = {};
    createdCats.forEach((cat) => {
      catMap[cat.name] = cat.id;
    });

    // 4. Create 20 sample products spread across categories
    console.log('📦 Seeding product catalog...');
    const productsData = [
      // Electronics
      {
        name: 'Smart Noise-Canceling Headphones',
        description: 'Immersive sound quality with active noise cancellation and a comfortable, ergonomic build.',
        price: 24999.00,
        stock: 25,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Electronics'],
        isActive: true
      },
      {
        name: '4K Ultra HD Smart TV 55-inch',
        description: 'Vibrant colors and true-to-life details with built-in voice assistant smart triggers.',
        price: 39999.00,
        stock: 12,
        imageUrl: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Electronics'],
        isActive: true
      },
      {
        name: 'Mechanical Wireless Keyboard',
        description: 'Tactile gaming switches with multi-device Bluetooth pairings and per-key RGB backlights.',
        price: 8499.00,
        stock: 45,
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Electronics'],
        isActive: true
      },
      {
        name: 'Ergonomic Optical Gaming Mouse',
        description: 'Precision gaming sensor with side macros, adjustable weights, and hand contour wraps.',
        price: 3299.00,
        stock: 80,
        imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Electronics'],
        isActive: true
      },

      // Clothing
      {
        name: 'Premium Cotton Crewneck T-Shirt',
        description: 'Ultra-soft ring-spun cotton tee, pre-shrunk for maximum fit retention.',
        price: 999.00,
        stock: 100,
        imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Clothing'],
        isActive: true
      },
      {
        name: 'Slim Fit Denim Jeans',
        description: 'Classic five-pocket denim jeans with a hint of stretch for active daily flexibility.',
        price: 2499.00,
        stock: 65,
        imageUrl: 'https://images.unsplash.com/photo-1542272604-780c36856d67?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Clothing'],
        isActive: true
      },
      {
        name: 'Windproof Outdoor Athletic Jacket',
        description: 'Water-resistant outer shell with adjustable drawstrings, ideal for trail hiking.',
        price: 4999.00,
        stock: 35,
        imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Clothing'],
        isActive: true
      },
      {
        name: 'Breathable Mesh Running Shoes',
        description: 'Shock-absorbent midsoles with light mesh support for runners.',
        price: 3899.00,
        stock: 40,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Clothing'],
        isActive: true
      },

      // Books
      {
        name: 'The Pragmatic Programmer',
        description: 'Your journey to mastery. A timeless guide to coding architecture and soft skills.',
        price: 2899.00,
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Books'],
        isActive: true
      },
      {
        name: 'Introduction to Algorithms',
        description: 'The definitive text on algorithm design, data structures, and algorithmic complexity analysis.',
        price: 4299.00,
        stock: 15,
        imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Books'],
        isActive: true
      },
      {
        name: 'Clean Code handbook',
        description: 'A handbook of agile software craftsmanship. Teaches code refactoring structures.',
        price: 1999.00,
        stock: 50,
        imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Books'],
        isActive: true
      },
      {
        name: 'Designing Data-Intensive Applications',
        description: 'The big ideas behind reliable, scalable, and maintainable data storage patterns.',
        price: 3499.00,
        stock: 22,
        imageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Books'],
        isActive: true
      },

      // Home & Kitchen
      {
        name: 'Stainless Steel Electric Kettle',
        description: 'Fast boiling technology with automatic shutoff checks and cool-touch handle.',
        price: 1899.00,
        stock: 75,
        imageUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f6?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Home & Kitchen'],
        isActive: true
      },
      {
        name: 'High-Speed Blender',
        description: 'Pro extract blenders, ideal for crushing ice, nuts, and blending smoothies.',
        price: 5499.00,
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Home & Kitchen'],
        isActive: true
      },
      {
        name: 'Non-Stick Cookware Set',
        description: '10-piece aluminum pans and pots featuring scratch-resistant coatings and helper lids.',
        price: 12999.00,
        stock: 18,
        imageUrl: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Home & Kitchen'],
        isActive: true
      },
      {
        name: 'Robotic Vacuum Cleaner',
        description: 'Smart floor cleaning robot with collision sensors, home path maps, and auto charging docks.',
        price: 28999.00,
        stock: 9,
        imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Home & Kitchen'],
        isActive: true
      },

      // Sports
      {
        name: 'Carbon Fiber Badminton Racket',
        description: 'Super lightweight carbon graphite body offering explosive smashes and defensive swings.',
        price: 4500.00,
        stock: 55,
        imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Sports'],
        isActive: true
      },
      {
        name: 'Waterproof 2-Person Camping Tent',
        description: 'Double-walled dome tent with built-in rainfly covers and quick-clip assembly sets.',
        price: 6800.00,
        stock: 25,
        imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Sports'],
        isActive: true
      },
      {
        name: 'Anti-Burst Exercise Gym Ball',
        description: 'Robust balance ball for core strength building, comes with hand pump accessories.',
        price: 990.00,
        stock: 90,
        imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Sports'],
        isActive: true
      },
      {
        name: 'Premium Leather Basketball Size 7',
        description: 'Moisture-absorbent leather composite cover providing true grips on outdoor courts.',
        price: 2499.00,
        stock: 45,
        imageUrl: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&auto=format&fit=crop&q=80',
        categoryId: catMap['Sports'],
        isActive: true
      }
    ];

    const createdProds = await Product.bulkCreate(productsData, { transaction: t, returning: true });

    // 5. Create Sample Order for test customer with 2 items
    console.log('💳 Seeding sample orders...');
    const item1 = createdProds[0]; // Headphones
    const item2 = createdProds[2]; // Wireless Keyboard

    const qty1 = 1;
    const qty2 = 2;
    const totalAmount = parseFloat(item1.price) * qty1 + parseFloat(item2.price) * qty2;

    const sampleOrder = await Order.create({
      userId: customer.id,
      shippingAddress: 'Test Customer, 123 Test Street, Bengaluru, Karnataka - 560001, India (Phone: 9876543210)',
      paymentMode: 'COD',
      totalAmount,
      status: 'pending'
    }, { transaction: t });

    // Create Order Items
    await OrderItem.create({
      orderId: sampleOrder.id,
      productId: item1.id,
      quantity: qty1,
      unitPrice: item1.price
    }, { transaction: t });

    await OrderItem.create({
      orderId: sampleOrder.id,
      productId: item2.id,
      quantity: qty2,
      unitPrice: item2.price
    }, { transaction: t });

    // Decrement inventory stocks
    item1.stock -= qty1;
    item2.stock -= qty2;
    await item1.save({ transaction: t });
    await item2.save({ transaction: t });

    // Commit Transaction
    await t.commit();
    console.log('✨ Database seeding completed successfully!');
  } catch (error) {
    // Rollback transaction on failure
    await t.rollback();
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    // Close connection
    await sequelize.close();
  }
};

seedDatabase();
