import { useEffect, useState } from "react";
import { Package, RefreshCw } from "lucide-react";
import { ordersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function OrdersView({ onOpenAuth }) {
  const { userToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = async () => {
    if (!userToken) return;
    setLoading(true);
    setError("");
    try {
      const data = await ordersApi.list(userToken);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [userToken]);

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    setError("");
    try {
      await ordersApi.cancel(orderId, userToken);
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  if (!userToken) {
    return (
      <div className="panel centered-panel">
        <Package size={32} />
        <h2>Sign in to view your orders</h2>
        <p className="muted">
          Track active deliveries and manage your order history.
        </p>
        <button type="button" className="btn primary" onClick={onOpenAuth}>
          Sign in / Register
        </button>
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <div className="section-head">
        <div>
          <h1>My Orders</h1>
          <p className="muted">
            Orders placed from your account. Only PLACED orders can be cancelled.
          </p>
        </div>
        <button
          type="button"
          className="btn outline"
          onClick={loadOrders}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <Package size={28} />
          <p>No orders yet.</p>
          <span className="muted">
            Browse restaurants to place your first order.
          </span>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const items = Array.isArray(order.items) ? order.items : [];
            const isPlaced = order.status === "PLACED";
            return (
              <article key={order.id} className="order-card">
                <div className="order-top">
                  <div>
                    <div className="order-id">Order #{order.id}</div>
                    <div className="muted small">
                      {new Date(order.created_at).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`status-pill ${order.status?.toLowerCase()}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-items">
                  {items.map((item, idx) => (
                    <div key={idx} className="order-item-row">
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span>
                        ₹{(Number(item.price) * Number(item.quantity)).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-footer">
                  <div className="muted small">
                    <strong>Deliver to:</strong> {order.delivery_address}
                  </div>
                  <div className="order-actions">
                    <strong>₹{Number(order.total_amount).toFixed(2)}</strong>
                    {isPlaced && (
                      <button
                        type="button"
                        className="btn danger-outline"
                        disabled={cancellingId === order.id}
                        onClick={() => handleCancel(order.id)}
                      >
                        {cancellingId === order.id
                          ? "Cancelling..."
                          : "Cancel order"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
