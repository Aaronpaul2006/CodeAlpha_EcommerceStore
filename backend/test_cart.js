require('dotenv').config();
const { User, Category, Product, Cart, CartItem } = require('./src/models');

async function runCartTests() {
  const baseURL = 'http://localhost:3000/api/v1';

  try {
    console.log('Cleaning database for cart tests...');
    // Cascade delete tables
    await CartItem.destroy({ where: {} });
    await Cart.destroy({ where: {} });
    await Product.destroy({ truncate: { cascade: true } });
    await Category.destroy({ truncate: { cascade: true } });
    await User.destroy({ where: { email: ['customer_a@shopvibe.com', 'customer_b@shopvibe.com'] } });

    console.log('Seeding users and products...');
    // Seed User A and User B
    const userA = await User.create({
      name: 'Customer A',
      email: 'customer_a@shopvibe.com',
      password: 'password123',
      role: 'customer'
    });
    const userB = await User.create({
      name: 'Customer B',
      email: 'customer_b@shopvibe.com',
      password: 'password123',
      role: 'customer'
    });

    // Seed category and product
    const category = await Category.create({
      name: 'Electronics',
      description: 'Gents gadgets'
    });
    const product = await Product.create({
      name: 'SmartTV 50in',
      description: '4K Smart LED TV',
      price: 500.00,
      stock: 5,
      categoryId: category.id
    });
    const productId = product.id;

    // 1. Log in both users to retrieve tokens
    console.log('\n--- Logging in Users A and B ---');
    const loginARes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer_a@shopvibe.com', password: 'password123' })
    });
    const loginAData = await loginARes.json();
    const tokenA = loginAData.data.token;

    const loginBRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer_b@shopvibe.com', password: 'password123' })
    });
    const loginBData = await loginBRes.json();
    const tokenB = loginBData.data.token;

    // 2. User A retrieves empty cart
    console.log('\n--- User A: Retrieve Empty Cart ---');
    const getCartRes = await fetch(`${baseURL}/cart`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const getCartData = await getCartRes.json();
    console.log('Get Cart Status:', getCartRes.status);
    console.log('Subtotal:', getCartData.data.subtotal);
    console.log('Items Count:', getCartData.data.cart.items.length);

    // 3. User A adds 2 SmartTVs
    console.log('\n--- User A: Add 2 SmartTVs ---');
    const addRes = await fetch(`${baseURL}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify({ productId, quantity: 2 })
    });
    const addData = await addRes.json();
    console.log('Add Item Status:', addRes.status);
    console.log('Updated Subtotal:', addData.data.subtotal);
    console.log('Updated Item Quantity:', addData.data.cart.items[0].quantity);
    const cartItemId = addData.data.cart.items[0].id;

    // 4. User A attempts to add 4 more SmartTVs (Total 6 > stock 5 -> should block!)
    console.log('\n--- User A: Add 4 More SmartTVs (Exceed Stock Check) ---');
    const addFailRes = await fetch(`${baseURL}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify({ productId, quantity: 4 })
    });
    const addFailData = await addFailRes.json();
    console.log('Add Exceeding Item Status (Expected 400):', addFailRes.status);
    console.log('Error Message:', addFailData.message);

    // 5. User B attempts to modify User A's cart item (Ownership boundary check - should block!)
    console.log('\n--- User B: Attempt Modify User A Cart Item (Forbidden Check) ---');
    const hackRes = await fetch(`${baseURL}/cart/items/${cartItemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`
      },
      body: JSON.stringify({ quantity: 3 })
    });
    const hackData = await hackRes.json();
    console.log('Hacker Update Status (Expected 403):', hackRes.status);
    console.log('Error Message:', hackData.message);

    // 6. User A updates item quantity to 3 (Valid stock update)
    console.log('\n--- User A: Update SmartTV Quantity to 3 ---');
    const updateRes = await fetch(`${baseURL}/cart/items/${cartItemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify({ quantity: 3 })
    });
    const updateData = await updateRes.json();
    console.log('Update Quantity Status:', updateRes.status);
    console.log('New Subtotal (Expected 1500):', updateData.data.subtotal);
    console.log('New Quantity (Expected 3):', updateData.data.cart.items[0].quantity);

    // 7. User A removes the item from the cart
    console.log('\n--- User A: Remove Item from Cart ---');
    const removeRes = await fetch(`${baseURL}/cart/items/${cartItemId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const removeData = await removeRes.json();
    console.log('Remove Item Status:', removeRes.status);
    console.log('Items Count After Delete:', removeData.data.cart.items.length);

    // 8. User A adds item again then clears cart
    console.log('\n--- User A: Add Item and Clear Cart ---');
    await fetch(`${baseURL}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify({ productId, quantity: 1 })
    });
    
    const clearRes = await fetch(`${baseURL}/cart`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const clearData = await clearRes.json();
    console.log('Clear Cart Status:', clearRes.status);
    console.log('Message:', clearData.message);

    // Check final cart is empty
    const checkRes = await fetch(`${baseURL}/cart`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const checkData = await checkRes.json();
    console.log('Final Items Count:', checkData.data.cart.items.length);

  } catch (error) {
    console.error('Execution failure during cart tests:', error);
  } finally {
    process.exit(0);
  }
}

runCartTests();
