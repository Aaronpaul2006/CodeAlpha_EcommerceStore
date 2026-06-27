require('dotenv').config();
const { User, Category, Product } = require('./src/models');

async function setupAdminAndRunTests() {
  const baseURL = 'http://localhost:3000/api/v1';
  
  try {
    // 1. Database seed: clean recreate admin user to avoid double hashing hook conflict
    console.log('Cleaning test state in PostgreSQL...');
    
    // Clear out product records first to prevent FK blocks
    await Product.destroy({ truncate: { cascade: true } });
    // Remove test categories
    await Category.destroy({ where: { name: ['Electronics', 'Books'] } });
    
    let admin = await User.findOne({ where: { email: 'admin@shopvibe.com' } });
    if (admin) {
      await admin.destroy();
    }
    
    admin = await User.create({
      name: 'Store Admin',
      email: 'admin@shopvibe.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('Admin user seeded successfully.');

    // 2. Log in the Admin user to extract the JWT token
    console.log('\n--- Logging in Admin ---');
    const loginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@shopvibe.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.data.token;

    // 3. Create a Category: Electronics (will contain products)
    console.log('\n--- Creating Category: Electronics ---');
    const catRes = await fetch(`${baseURL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Electronics',
        description: 'Electronic gadgets and devices'
      })
    });
    const catData = await catRes.json();
    const electronicsId = catData.data.category.id;

    // 4. Create an Empty Category: Books (will remain empty for delete testing)
    console.log('\n--- Creating Category: Books ---');
    const catRes2 = await fetch(`${baseURL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Books',
        description: 'Reading books'
      })
    });
    const catData2 = await catRes2.json();
    const booksId = catData2.data.category.id;

    // 5. Create a Product referencing Electronics
    console.log('\n--- Creating Product: Smartphone ---');
    const prodRes = await fetch(`${baseURL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'VibePhone X',
        description: 'Flagship smartphone with premium camera specs',
        price: 999.99,
        stock: 50,
        categoryId: electronicsId
      })
    });
    const prodData = await prodRes.json();
    const productId = prodData.data.product.id;

    // 6. Query public Category list
    console.log('\n--- Querying Public Categories ---');
    const getCatsRes = await fetch(`${baseURL}/categories`);
    const getCatsData = await getCatsRes.json();
    console.log('Get Categories Status:', getCatsRes.status);
    console.log('Categories Total (Expected 2):', getCatsData.data.categories.length);

    // 7. Query public Product catalog with sort, search, and category filter
    console.log('\n--- Querying Products (Search: VibePhone, Category, Sort: price_desc) ---');
    const getProdsRes = await fetch(`${baseURL}/products?search=VibePhone&categoryId=${electronicsId}&sort=price_desc&page=1&limit=5`);
    const getProdsData = await getProdsRes.json();
    console.log('Get Products Status:', getProdsRes.status);
    console.log('Pagination Meta:', JSON.stringify(getProdsData.pagination, null, 2));
    console.log('Products Found:', getProdsData.data.products.length);

    // 8. Eager Product details by ID
    console.log('\n--- Querying Product Details by ID ---');
    const getDetailRes = await fetch(`${baseURL}/products/${productId}`);
    const getDetailData = await getDetailRes.json();
    console.log('Get Details Status:', getDetailRes.status);

    // 9. Attempt to delete category containing product (Should fail with 400 Joi/business validation)
    console.log('\n--- Attempting Electronics Delete (Expected 400 Block) ---');
    const delCatFailRes = await fetch(`${baseURL}/categories/${electronicsId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const delCatFailData = await delCatFailRes.json();
    console.log('Delete Electronics Status:', delCatFailRes.status);
    console.log('Error Message:', delCatFailData.message);

    // 10. Attempt to delete empty category (Should succeed with 200)
    console.log('\n--- Attempting Books Delete (Expected 200 Success) ---');
    const delCatSuccessRes = await fetch(`${baseURL}/categories/${booksId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const delCatSuccessData = await delCatSuccessRes.json();
    console.log('Delete Books Status:', delCatSuccessRes.status);
    console.log('Message:', delCatSuccessData.message);

  } catch (error) {
    console.error('Test execution error:', error);
  } finally {
    process.exit(0);
  }
}

setupAdminAndRunTests();
