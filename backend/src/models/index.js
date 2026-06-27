const sequelize = require('../config/db');

// Import model builder functions
const createUserModel = require('./user.model');
const createCategoryModel = require('./category.model');
const createProductModel = require('./product.model');
const createCartModel = require('./cart.model');
const createCartItemModel = require('./cartItem.model');
const createOrderModel = require('./order.model');
const createOrderItemModel = require('./orderItem.model');

// Instantiate models in Sequelize connection
const User = createUserModel(sequelize);
const Category = createCategoryModel(sequelize);
const Product = createProductModel(sequelize);
const Cart = createCartModel(sequelize);
const CartItem = createCartItemModel(sequelize);
const Order = createOrderModel(sequelize);
const OrderItem = createOrderItemModel(sequelize);

// Configure model relationships (associations)
// 1. User <-> Cart (One-to-One)
User.hasOne(Cart, { foreignKey: 'userId', onDelete: 'CASCADE' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// 2. User <-> Order (One-to-Many)
User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });

// 3. Cart <-> CartItem (One-to-Many)
Cart.hasMany(CartItem, { foreignKey: 'cartId', onDelete: 'CASCADE' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId' });

// 4. CartItem <-> Product (Many-to-One)
CartItem.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' });

// 5. Order <-> OrderItem (One-to-Many)
Order.hasMany(OrderItem, { foreignKey: 'orderId', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// 6. OrderItem <-> Product (Many-to-One)
OrderItem.belongsTo(Product, { foreignKey: 'productId', onDelete: 'CASCADE' });

// 7. Product <-> Category (Many-to-One)
Product.belongsTo(Category, { foreignKey: 'categoryId', onDelete: 'RESTRICT' });
Category.hasMany(Product, { foreignKey: 'categoryId' });

// Synchronize database schema dynamically if in development
if (process.env.NODE_ENV === 'development') {
  console.log('[Sequelize]: NODE_ENV is development. Synchronizing tables (alter: true)...');
  sequelize.sync({ alter: true })
    .then(() => {
      console.log('[Sequelize]: All database tables synchronized successfully.');
    })
    .catch((error) => {
      console.error('[Sequelize]: Error synchronizing database schema:', error);
    });
}

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  Cart,
  CartItem,
  Order,
  OrderItem
};
