import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import * as cartApi from '../api/cart.api';

// Create Context
const CartContext = createContext(null);

/**
 * Cart Provider component.
 * Syncs cart with backend when authenticated, falls back to localStorage when guest.
 */
export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const [cart, setCart] = useState({ items: [], subtotal: 0 });
  const [loading, setLoading] = useState(true);

  // 1. Sync cart state on mount and authentication toggles
  useEffect(() => {
    const syncCart = async () => {
      setLoading(true);
      if (isAuthenticated) {
        try {
          const response = await cartApi.getCart();
          // Backend response structure: { success, message, data: { cart: { items }, subtotal } }
          const backendCart = response.data.cart;
          const subtotal = response.data.subtotal;
          setCart({
            items: backendCart.items || [],
            subtotal: parseFloat(subtotal) || 0
          });
        } catch (err) {
          console.error('Failed to sync shopping cart from database:', err);
        }
      } else {
        // Guest mode: load from localStorage
        try {
          const storedCart = localStorage.getItem('cart');
          if (storedCart) {
            setCart(JSON.parse(storedCart));
          } else {
            setCart({ items: [], subtotal: 0 });
          }
        } catch (e) {
          console.error('Failed to parse local guest cart storage:', e);
          setCart({ items: [], subtotal: 0 });
        }
      }
      setLoading(false);
    };

    syncCart();
  }, [isAuthenticated, token]);

  // 2. Persist guest cart to local storage
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, isAuthenticated]);

  /**
   * Helper to recalculate guest cart subtotal.
   */
  const calculateGuestSubtotal = (items) => {
    let sum = 0;
    for (const item of items) {
      if (item.Product) {
        sum += item.quantity * parseFloat(item.Product.price);
      }
    }
    return Math.round(sum * 100) / 100;
  };

  /**
   * Add a product to the cart (optimistic UI update + API call).
   */
  const addToCart = async (product, quantity = 1) => {
    const parsedQty = parseInt(quantity, 10);

    // Compute optimistic state update
    const existingIndex = cart.items.findIndex(item => item.productId === product.id);
    let updatedItems = [...cart.items];

    if (existingIndex > -1) {
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: updatedItems[existingIndex].quantity + parsedQty
      };
    } else {
      updatedItems.push({
        id: product.id, // For guest, we use product.id as item.id
        productId: product.id,
        quantity: parsedQty,
        Product: product
      });
    }

    const optimisticSubtotal = calculateGuestSubtotal(updatedItems);
    
    // Set optimistic UI state
    setCart({ items: updatedItems, subtotal: optimisticSubtotal });

    if (isAuthenticated) {
      try {
        const response = await cartApi.addToCart(product.id, parsedQty);
        const backendCart = response.data.cart;
        const subtotal = response.data.subtotal;
        setCart({
          items: backendCart.items || [],
          subtotal: parseFloat(subtotal) || 0
        });
      } catch (err) {
        console.error('Failed to add item to backend cart, rolling back:', err);
        // Rollback state by re-fetching cart
        try {
          const res = await cartApi.getCart();
          setCart({ items: res.data.cart.items || [], subtotal: parseFloat(res.data.subtotal) || 0 });
        } catch (rollbackErr) {
          console.error('Failed to rollback cart:', rollbackErr);
        }
      }
    }
  };

  /**
   * Remove a specific item from the cart.
   */
  const removeFromCart = async (cartItemId) => {
    // Optimistic UI update
    const updatedItems = cart.items.filter(item => item.id !== cartItemId);
    const optimisticSubtotal = calculateGuestSubtotal(updatedItems);
    setCart({ items: updatedItems, subtotal: optimisticSubtotal });

    if (isAuthenticated) {
      try {
        const response = await cartApi.removeCartItem(cartItemId);
        const backendCart = response.data.cart;
        const subtotal = response.data.subtotal;
        setCart({
          items: backendCart.items || [],
          subtotal: parseFloat(subtotal) || 0
        });
      } catch (err) {
        console.error('Failed to delete item from backend cart, rolling back:', err);
        try {
          const res = await cartApi.getCart();
          setCart({ items: res.data.cart.items || [], subtotal: parseFloat(res.data.subtotal) || 0 });
        } catch (rollbackErr) {
          console.error(rollbackErr);
        }
      }
    }
  };

  /**
   * Update the quantity of a specific cart item.
   */
  const updateQuantity = async (cartItemId, quantity) => {
    const parsedQty = parseInt(quantity, 10);
    if (parsedQty <= 0) {
      await removeFromCart(cartItemId);
      return;
    }

    // Optimistic UI update
    const updatedItems = cart.items.map(item =>
      item.id === cartItemId ? { ...item, quantity: parsedQty } : item
    );
    const optimisticSubtotal = calculateGuestSubtotal(updatedItems);
    setCart({ items: updatedItems, subtotal: optimisticSubtotal });

    if (isAuthenticated) {
      try {
        const response = await cartApi.updateCartItem(cartItemId, parsedQty);
        const backendCart = response.data.cart;
        const subtotal = response.data.subtotal;
        setCart({
          items: backendCart.items || [],
          subtotal: parseFloat(subtotal) || 0
        });
      } catch (err) {
        console.error('Failed to update cart item quantity, rolling back:', err);
        try {
          const res = await cartApi.getCart();
          setCart({ items: res.data.cart.items || [], subtotal: parseFloat(res.data.subtotal) || 0 });
        } catch (rollbackErr) {
          console.error(rollbackErr);
        }
      }
    }
  };

  /**
   * Clears all items out of the cart.
   */
  const clearCart = async () => {
    setCart({ items: [], subtotal: 0 });

    if (isAuthenticated) {
      try {
        await cartApi.clearCart();
      } catch (err) {
        console.error('Failed to empty backend cart:', err);
      }
    }
  };

  // Computed properties
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.subtotal;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

/**
 * Hook to consume CartContext.
 */
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
