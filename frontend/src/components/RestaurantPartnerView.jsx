import { useEffect, useState } from "react";
import { Plus, Store, UtensilsCrossed } from "lucide-react";
import { restaurantsApi } from "../api/client";

export default function RestaurantPartnerView() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [foods, setFoods] = useState([]);

  const [restName, setRestName] = useState("");
  const [restAddress, setRestAddress] = useState("");
  const [creatingRest, setCreatingRest] = useState(false);

  const [foodName, setFoodName] = useState("");
  const [foodPrice, setFoodPrice] = useState("");
  const [creatingFood, setCreatingFood] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRestaurants = async (selectNewestId) => {
    try {
      const data = await restaurantsApi.list();
      const list = data.restaurants || [];
      setRestaurants(list);
      if (selectNewestId) {
        setSelectedId(selectNewestId);
      } else if (!selectedId && list.length > 0) {
        setSelectedId(list[0]._id);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadRestaurants();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setFoods([]);
      return;
    }
    restaurantsApi
      .getFoods(selectedId)
      .then((data) => setFoods(data.foods || []))
      .catch((err) => setError(err.message));
  }, [selectedId]);

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCreatingRest(true);
    try {
      const res = await restaurantsApi.create({
        name: restName,
        address: restAddress,
      });
      setRestName("");
      setRestAddress("");
      setMessage(`Created "${res.restaurant.name}"`);
      await loadRestaurants(res.restaurant._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingRest(false);
    }
  };

  const handleCreateFood = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setError("");
    setMessage("");
    setCreatingFood(true);
    try {
      const res = await restaurantsApi.createFood(selectedId, {
        name: foodName,
        price: Number(foodPrice),
      });
      setFoodName("");
      setFoodPrice("");
      setMessage(`Added "${res.food.name}" to menu`);
      const updated = await restaurantsApi.getFoods(selectedId);
      setFoods(updated.foods || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingFood(false);
    }
  };

  return (
    <div className="stack-lg">
      <div>
        <h1>Restaurant Partner</h1>
        <p className="muted">
          Register restaurants and manage their menu items.
        </p>
      </div>

      {message && <div className="alert success">{message}</div>}
      {error && <div className="alert error">{error}</div>}

      <div className="two-col">
        <section className="panel">
          <div className="panel-title">
            <Store size={18} />
            <h2>Add Restaurant</h2>
          </div>

          <form onSubmit={handleCreateRestaurant} className="stack">
            <label className="field">
              <span>Restaurant name</span>
              <input
                type="text"
                required
                placeholder="Spice Garden"
                value={restName}
                onChange={(e) => setRestName(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Address</span>
              <input
                type="text"
                required
                placeholder="12 Indiranagar, Bengaluru"
                value={restAddress}
                onChange={(e) => setRestAddress(e.target.value)}
              />
            </label>

            <button
              type="submit"
              className="btn primary"
              disabled={creatingRest}
            >
              <Plus size={16} />
              {creatingRest ? "Creating..." : "Create restaurant"}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-title">
            <UtensilsCrossed size={18} />
            <h2>Manage Menu</h2>
          </div>

          {restaurants.length === 0 ? (
            <p className="muted">
              Create a restaurant first to add dishes to its menu.
            </p>
          ) : (
            <div className="stack">
              <label className="field">
                <span>Select restaurant</span>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  {restaurants.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name} — {r.address}
                    </option>
                  ))}
                </select>
              </label>

              <form onSubmit={handleCreateFood} className="inline-form">
                <input
                  type="text"
                  required
                  placeholder="Dish name (e.g. Paneer Tikka)"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                />
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="Price (₹)"
                  value={foodPrice}
                  onChange={(e) => setFoodPrice(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn primary"
                  disabled={creatingFood}
                >
                  <Plus size={16} />
                  Add
                </button>
              </form>

              <div className="divider" />

              <div className="stack-sm">
                <strong className="small">
                  Current menu ({foods.length})
                </strong>
                {foods.length === 0 ? (
                  <p className="muted small">No dishes added yet.</p>
                ) : (
                  <ul className="simple-list">
                    {foods.map((food) => (
                      <li key={food._id}>
                        <span>{food.name}</span>
                        <strong>₹{Number(food.price).toFixed(2)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
