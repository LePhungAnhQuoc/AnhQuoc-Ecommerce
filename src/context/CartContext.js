'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();
const CART_STORAGE_KEY = 'anhquoc-store-cart';

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  useEffect(() => {
    const restoreCart = () => {
      try {
        const storedCart = window.localStorage.getItem(CART_STORAGE_KEY);
        if (storedCart) {
          const parsedCart = JSON.parse(storedCart);
          const isValidCart = Array.isArray(parsedCart)
            && parsedCart.every((item) => (
              item
              && typeof item === 'object'
              && item.id != null
              && Number.isInteger(item.quantity)
              && item.quantity >= 1
            ));

          if (!isValidCart) {
            throw new Error('Stored cart has an invalid format.');
          }

          setCart(parsedCart);
        }
      } catch (error) {
        console.error('Failed to restore cart from localStorage.', error);
      } finally {
        setIsCartLoaded(true);
      }
    };

    const frameId = requestAnimationFrame(restoreCart);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!isCartLoaded) return;

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Failed to save cart to localStorage.', error);
    }
  }, [cart, isCartLoaded]);

  const addToCart = (product, quantity = 1) => {
    console.log('Adding to cart:', product);
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prevCart, { ...product, quantity }];
    });
  };

  const incrementQuantity = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decrementQuantity = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const setItemQuantity = (id, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        incrementQuantity,
        decrementQuantity,
        setItemQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);