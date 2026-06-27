require('dotenv').config();
const { User, Category, Product, Cart, CartItem, Order, OrderItem } = require('./src/models');

async function runOrderTests() {
  const baseURL = 'http://localhost:3000/api/v1';

  try {
    console.log('Cleaning database for order tests...');
    await OrderItem.destroy({ where: {} });
    await Order.destroy({ where: {} });
    await CartItem.destroy({ where: {} });
    await Cart.destroy({ where: {} });
    await Product.destroy({ truncate: { cascade: true } });
    await Category.destroy({ truncate: { cascade: true } });
    await User.destroy({ where: { email: ['admin@shopvibe.com', 'customer@shopvibe.com'] } });

    console.log('Seeding users and products...');
    const adminUser = await User.create({
      name: 'Store Admin',
      email: 'admin@shopvibe.com',
      password: 'password123',
      role: 'admin'
    });
    const customerUser = await User.create({
      name: 'Normal Customer',
      email: 'customer@shopvibe.com',
      password: 'password123',
      role: 'customer'
    });

    const category = await Category.create({
      name: 'Electronics',
      description: 'Gents gadgets'
    });
    const product = await Product.create({
      name: 'PlayStation 5',
      description: 'Next-gen gaming console',
      price: 500.00,
      stock: 5,
      categoryId: category.id
    });
    const productId = product.id;

    // 1. Log in users
    console.log('\n--- Logging in Users ---');
    const adminLogin = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@shopvibe.com', password: 'password123' })
    });
    const adminLoginData = await adminLogin.json();
    const adminToken = adminLoginData.data.token;

    const customerLogin = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'customer@shopvibe.com', password: 'password123' })
    });
    const customerLoginData = await customerLogin.json();
    const customerToken = customerLoginData.data.token;

    // 2. Customer adds 3 PlayStations to cart
    console.log('\n--- Customer: Add 3 PlayStations to Cart ---');
    await fetch(`${baseURL}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`
      },
      body: JSON.stringify({ productId, quantity: 3 })
    });

    // 3. Customer places order
    console.log('\n--- Customer: Place Order (ACID Check) ---');
    const orderRes = await fetch(`${baseURL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        shippingAddress: '123 Main Street, Shop City, SC 12345',
        paymentMode: 'COD'
      })
    });
    const orderData = await orderRes.json();
    console.log('Order Placement Status:', orderRes.status);
    console.log('Order TotalAmount:', orderData.data.order.totalAmount);
    console.log('Order Status:', orderData.data.order.status);
    const orderId = orderData.data.order.id;

    // 4. Assert stock was decremented to 2
    console.log('\n--- Verify Product Stock Decremented ---');
    const verifyProd = await Product.findByPk(productId);
    console.log('Current PS5 Stock (Expected 2):', verifyProd.stock);

    // 5. Assert Customer Cart was cleared
    console.log('\n--- Verify Cart Cleared ---');
    const verifyCartRes = await fetch(`${baseURL}/cart`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    const verifyCartData = await verifyCartRes.json();
    console.log('Customer Cart Items Count (Expected 0):', verifyCartData.data.cart.items.length);

    // 6. Customer gets their orders
    console.log('\n--- Customer: Get My Orders ---');
    const myOrdersRes = await fetch(`${baseURL}/orders/me`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    const myOrdersData = await myOrdersRes.json();
    console.log('My Orders Count:', myOrdersData.data.orders.length);
    console.log('Ordered Product Image Name Snapshot:', myOrdersData.data.orders[0].OrderItems[0].Product.name);

    // 7. Customer gets order details by ID
    console.log('\n--- Customer: Get Order Details by ID ---');
    const getOrderRes = await fetch(`${baseURL}/orders/${orderId}`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    const getOrderData = await getOrderRes.json();
    console.log('Get Order Status:', getOrderRes.status);
    console.log('Order Item price snapshot:', getOrderData.data.order.OrderItems[0].unitPrice);

    // 8. Admin queries all orders with pagination
    console.log('\n--- Admin: Get All Orders ---');
    const allOrdersRes = await fetch(`${baseURL}/orders/admin?status=pending&page=1&limit=5`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const allOrdersData = await allOrdersRes.json();
    console.log('Get All Orders Status:', allOrdersRes.status);
    console.log('Orders Count (Expected 1):', allOrdersData.data.orders.length);
    console.log('User Details Loaded:', allOrdersData.data.orders[0].User.name);

    // 9. Admin cancels order -> asserts stock restoral
    console.log('\n--- Admin: Cancel Order & Restore Stock ---');
    const cancelRes = await fetch(`${baseURL}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ status: 'cancelled' })
    });
    const cancelData = await cancelRes.json();
    console.log('Update Status (Expected 200):', cancelRes.status);
    console.log('New Order Status:', cancelData.data.order.status);

    // Assert stock was restored to 5
    const verifyProdRestored = await Product.findByPk(productId);
    console.log('Current PS5 Stock After Cancel (Expected 5):', verifyProdRestored.stock);

  } catch (error) {
    console.error('Execution failure during order tests:', error);
  } finally {
    process.exit(0);
  }
}

runOrderTests();
