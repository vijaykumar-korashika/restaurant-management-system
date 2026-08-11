import { useEffect, useState } from "react";
import api from "../api/axios";

const statusColors = {
  pending: "badge-out",
  preparing: "badge-out",
  ready: "badge-in",
  served: "badge-in",
  cancelled: "badge-out",
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/orders/my");
      setOrders(res.data);
    } catch {
      setError("Couldn't load your orders right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  return (
    <div className="cart-page">
      <div className="menu-hero">
        <span className="auth-eyebrow">Order History</span>
        <h1>My Orders</h1>
        <p>{orders.length === 0 ? "You haven't placed any orders yet." : `${orders.length} order(s)`}</p>
      </div>

      {error && <div className="auth-alert">{error}</div>}

      {loading ? (
        <p className="menu-empty">Loading…</p>
      ) : orders.length === 0 ? (
        <p className="menu-empty">No orders yet — head to the menu and place your first order.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-card-head">
                <div>
                  <h3>Order #{order.id}</h3>
                  <span className="order-card-date">
                    {new Date(order.created_at).toLocaleString()}
                  </span>
                </div>
                <span className={`menu-badge ${statusColors[order.status] || "badge-out"}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-summary-box">
                {order.items.map((item) => (
                  <div key={item.id} className="order-summary-row">
                    <span>{item.item_name} × {item.quantity}</span>
                    <span>₹{item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
                <div className="order-summary-total">
                  <span>Total</span>
                  <span>₹{order.total_price.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}