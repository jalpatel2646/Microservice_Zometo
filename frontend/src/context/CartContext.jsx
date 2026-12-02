import { createContext, useContext, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({
    restaurantId: null,
    restaurantName: "",
    items: [],
  });

  const addItem = (restaurant, food) => {
    setCart((prev) => {
      const isDifferentRestaurant =
        prev.restaurantId && prev.restaurantId !== restaurant._id;

      const baseItems = isDifferentRestaurant ? [] : prev.items;
      const existing = baseItems.find((item) => item.foodId === food._id);

      const nextItems = existing
        ? baseItems.map((item) =>
            item.foodId === food._id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [
            ...baseItems,
            {
              foodId: food._id,
              name: food.name,
              price: Number(food.price),
              quantity: 1,
            },
          ];

      return {
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        items: nextItems,
      };
    });
  };

  const updateQuantity = (foodId, delta) => {
    setCart((prev) => {
      const nextItems = prev.items
        .map((item) =>
          item.foodId === foodId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);

      if (nextItems.length === 0) {
        return { restaurantId: null, restaurantName: "", items: [] };
      }

      return { ...prev, items: nextItems };
    });
  };

  const clearCart = () => {
    setCart({ restaurantId: null, restaurantName: "", items: [] });
  };

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        totalAmount,
        addItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
