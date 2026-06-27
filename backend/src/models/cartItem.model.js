const { DataTypes } = require('sequelize');

/**
 * CartItem Model definition.
 */
module.exports = (sequelize) => {
  const CartItem = sequelize.define('CartItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    cartId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'carts',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      validate: {
        isInt: true,
        min: 1
      }
    }
  }, {
    tableName: 'cart_items',
    timestamps: true,
    indexes: [
      {
        name: 'cart_item_cart_product_unique',
        unique: true,
        fields: ['cartId', 'productId']
      }
    ]
  });

  return CartItem;
};
