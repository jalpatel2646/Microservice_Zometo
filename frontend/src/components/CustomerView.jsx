import { useEffect, useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { ordersApi, restaurantsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function CustomerView({ onOpenAuth, onOrderPlaced }) {
  const { userToken } = useAuth();
  const { cart, itemCount, totalAmount, addItem, updateQuantity, clearCart } =
    useCart();

  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [error, setError] = useState("");

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");
  const [orderError, setOrderError] = useState("");

  const fetchRestaurants = async () => {
    setLoadingRestaurants(true);
    setError("");
    try {
      const data = await restaurantsApi.list();
      setRestaurants(data.restaurants || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingRestaurants(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const openMenu = async (restaurant) => {
    setSelectedRestaurant(restaurant);
    setLoadingFoods(true);
    setError("");
    try {
      const data = await restaurantsApi.getFoods(restaurant._id);
      setFoods(data.foods || []);
    } catch (err) {
      setError(err.message);
      setFoods([]);
    } finally {
      setLoadingFoods(false);
    }
  };

  const getItemQuantity = (foodId) => {
    if (cart.restaurantId !== selectedRestaurant?._id) return 0;
    const found = cart.items.find((i) => i.foodId === foodId);
    return found ? found.quantity : 0;
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setOrderError("");
    setOrderMessage("");

    if (!userToken) {
      onOpenAuth();
      return;
    }

    if (cart.items.length === 0) return;

    setPlacingOrder(true);
    try {
      await ordersApi.create(
        {
          restaurantId: cart.restaurantId,
          items: cart.items.map((item) => ({
            foodId: item.foodId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount,
          deliveryAddress,
        },
        userToken
      );

      clearCart();
      setDeliveryAddress("");
      setOrderMessage("Order placed! You can track it in My Orders.");
      if (onOrderPlaced) onOrderPlaced();
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  const filteredRestaurants = restaurants.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) || r.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="customer-layout">
      <section className="main-column">
        {!selectedRestaurant ? (
          <>
            <div className="section-head">
              <div>
                <h1>Restaurants near you</h1>
                <p className="muted">
                  Browse kitchens and build your order in seconds.
                </p>
              </div>
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search restaurant or area..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {error && <div className="alert error">{error}</div>}

            {loadingRestaurants ? (
              <div className="empty-state">Loading restaurants...</div>
            ) : filteredRestaurants.length === 0 ? (
              <div className="empty-state">
                <Store size={28} />
                <p>No restaurants found.</p>
                <span className="muted">
                  Add a restaurant in the Restaurant Partner tab to get started.
                </span>
              </div>
            ) : (
              <div className="card-grid">
                {filteredRestaurants.map((restaurant) => (
                  <article
                    key={restaurant._id}
                    className="restaurant-card"
                    onClick={() => openMenu(restaurant)}
                  >
                    <div className="restaurant-badge">
                      {restaurant.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="restaurant-info">
                      <h3>{restaurant.name}</h3>
                      <p className="muted address-line">
                        <MapPin size={14} />
                        <span>{restaurant.address}</span>
                      </p>
                    </div>
                    <span className="link-action">View menu →</span>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="menu-header">
              <button
                type="button"
                className="btn ghost"
                onClick={() => setSelectedRestaurant(null)}
              >
                <ArrowLeft size={16} />
                All restaurants
              </button>
              <div>
                <h1>{selectedRestaurant.name}</h1>
                <p className="muted address-line">
                  <MapPin size={14} />
                  <span>{selectedRestaurant.address}</span>
                </p>
              </div>
            </div>

            {error && <div className="alert error">{error}</div>}

            {loadingFoods ? (
              <div className="empty-state">Loading menu...</div>
            ) : foods.length === 0 ? (
              <div className="empty-state">
                <UtensilsCrossed size={28} />
                <p>No dishes on this menu yet.</p>
                <span className="muted">
                  Use the Restaurant Partner tab to add food items.
                </span>
              </div>
            ) : (
              <div className="menu-list">
                {foods.map((food) => {
                  const qty = getItemQuantity(food._id);
                  return (
                    <div key={food._id} className="menu-item">
                      <div>
                        <h3>{food.name}</h3>
                        <p className="price">₹{Number(food.price).toFixed(2)}</p>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          className="btn outline"
                          onClick={() => addItem(selectedRestaurant, food)}
                        >
                          <Plus size={15} />
                          Add
                        </button>
                      ) : (
                        <div className="qty-control">
                          <button
                            type="button"
                            onClick={() => updateQuantity(food._id, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(food._id, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      <aside className="cart-panel">
        <div className="cart-header">
          <div className="cart-title">
            <ShoppingBag size={18} />
            <h2>Your Cart</h2>
          </div>
          {itemCount > 0 && (
            <button type="button" className="text-btn" onClick={clearCart}>
              Clear
            </button>
          )}
        </div>

        {orderMessage && <div className="alert success">{orderMessage}</div>}
        {orderError && <div className="alert error">{orderError}</div>}

        {cart.items.length === 0 ? (
          <div className="cart-empty">
            <p className="muted">
              Your cart is empty. Pick a restaurant and add dishes to order.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="stack">
            <div className="cart-restaurant">
              Ordering from <strong>{cart.restaurantName}</strong>
            </div>

            <div className="cart-items">
              {cart.items.map((item) => (
                <div key={item.foodId} className="cart-item">
                  <div>
                    <div className="cart-item-name">{item.name}</div>
                    <div className="muted small">
                      ₹{item.price.toFixed(2)} each
                    </div>
                  </div>
                  <div className="cart-item-right">
                    <div className="qty-control compact">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, -1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.foodId, 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="cart-line-total">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <label className="field">
              <span>Delivery address</span>
              <textarea
                rows={2}
                required
                placeholder="Flat 402, MG Road, Bengaluru"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            </label>

            <div className="cart-total-row">
              <span>Total</span>
              <strong>₹{totalAmount.toFixed(2)}</strong>
            </div>

            <button
              type="submit"
              className="btn primary"
              disabled={placingOrder}
            >
              {!userToken
                ? "Sign in to place order"
                : placingOrder
                ? "Placing order..."
                : `Place order • ₹${totalAmount.toFixed(2)}`}
            </button>
          </form>
        )}
      </aside>
    </div>
  );
}
