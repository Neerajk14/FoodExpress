import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  addToCart as addToCartAPI,
  getCart,
  updateCartItem as updateCartItemAPI,
  removeCartItem as removeCartItemAPI,
  clearCart as clearCartAPI,
} from "../services/cartService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { token, isAuthenticated,user } = useAuth();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }

    try {
      setLoading(true);
      const data = await getCart();
      setCart(data);
    } catch (error) {
      console.error("Failed to load cart:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
     if (user?.role !== "Customer") {
    setCart(null);   // cart ka initial state [] hai to [] rakho
    return;
  }
  loadCart();
  }, [ user?.role]);

  const addItem = async (data) => {
    await addToCartAPI(data);
    await loadCart();
  };

  const updateItem = async (cartItemId, quantity) => {
    await updateCartItemAPI(cartItemId, quantity);
    await loadCart();
  };

  const removeItem = async (cartItemId) => {
    await removeCartItemAPI(cartItemId);
    await loadCart();
  };

  const emptyCart = async () => {
    await clearCartAPI();
    await loadCart();
  };

  const cartCount = cart?.totalItems || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        cartCount,
        addItem,
        updateItem,
        removeItem,
        emptyCart,
        loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}