import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";

function decodeRole(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).role;
  } catch {
    return null;
  }
}

const STATUS_FLOW = ["pending", "preparing", "ready", "served"];

const statusColors = {
  pending: "badge-out",
  preparing: "badge-out",
  ready: "badge-in",
  served: "badge-in",
  cancelled: "badge-out",
};

export default function Kitchen() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;
  const allowed = ["admin", "chef", "waiter"].includes(role);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/orders/");
      setOrders(res.data);
    } catch {
      setError("Couldn't load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!allowed) return;
    loadOrders();
    const interval = setInterval(loadOrders, 10000); // auto-refresh every 10s
    return () => clearInterval(interval);
  }, [allowed]);

  const nextStatus = (current) => {
    const idx = STATUS_FLOW.indexOf(current);
    if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  const handleAdvance = async (order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    setUpdatingId(order.id);
    try {
      await api.patch(`/api/orders/${order.id}/status`, { status: next });
      loadOrders();
    } catch {
      setError("Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancel = async (order) => {
    setUpdatingId(order.id);
    try {
      await api.patch(`/api/orders/${order.id}/status`, { status: "cancelled" });
      loadOrders();
    } catch {
      setError("Could not cancel order.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (!token || !allowed) {
    return <Navigate to="/menu" />;
  }

  const activeOrders = orders.filter((o) => !["served", "cancelled"].includes(o.status));
  const pastOrders = orders.filter((o) => ["served", "cancelled"].includes(o.status));

  return (
    <div className="cart-page" style={{ maxWidth: 900 }}>
      <div className="menu-hero">
        <span className="auth-eyebrow">Kitchen View</span>
        <h1>Incoming Orders</h1>
        <p>{activeOrders.length} active order(s)</p>
      </div>

      {error && <div className="auth-alert">{error}</div>}

      {loading ? (
        <p className="menu-empty">Loading orders…</p>
      ) : activeOrders.length === 0 ? (
        <p className="menu-empty">No active orders right now.</p>
      ) : (
        <div className="orders-list">
          {activeOrders.map((order) => (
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

              <div className="kitchen-actions">
                {nextStatus(order.status) && (
                  <button
                    className="auth-submit"
                    style={{ maxWidth: 220 }}
                    disabled={updatingId === order.id}
                    onClick={() => handleAdvance(order)}
                  >
                    {updatingId === order.id
                      ? "Updating…"
                      : `Mark as ${nextStatus(order.status)}`}
                  </button>
                )}
                <button
                  className="navbar-logout"
                  disabled={updatingId === order.id}
                  onClick={() => handleCancel(order)}
                >
                  Cancel order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pastOrders.length > 0 && (
        <>
          <div className="menu-section-head" style={{ marginTop: 40 }}>
            <h2>Completed</h2>
          </div>
          <div className="orders-list">
            {pastOrders.map((order) => (
              <div key={order.id} className="order-card" style={{ opacity: 0.6 }}>
                <div className="order-card-head">
                  <h3>Order #{order.id}</h3>
                  <span className={`menu-badge ${statusColors[order.status]}`}>{order.status}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}