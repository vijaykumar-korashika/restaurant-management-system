import { useEffect, useMemo, useState } from "react";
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

export default function ChefDashboard() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;
  const allowed = ["admin", "chef"].includes(role);

  const [tab, setTab] = useState("orders"); // "orders" | "menu"

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [items, setItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const res = await api.get("/api/orders/");
      setOrders(res.data);
    } catch {
      setOrdersError("Couldn't load orders.");
    } finally {
      setOrdersLoading(false);
    }
  };

  const loadMenu = async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      const res = await api.get("/api/menu/");
      setItems(res.data);
    } catch {
      setMenuError("Couldn't load menu.");
    } finally {
      setMenuLoading(false);
    }
  };

  useEffect(() => {
    if (!allowed) return;
    loadOrders();
    loadMenu();
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, [allowed]);

  const activeOrders = useMemo(
    () => orders.filter((o) => !["served", "cancelled"].includes(o.status)),
    [orders]
  );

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
      setOrdersError("Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleAvailability = async (item) => {
    setTogglingId(item.id);
    try {
      await api.patch(`/api/menu/${item.id}/availability`, null, {
        params: { is_available: !item.is_available },
      });
      loadMenu();
    } catch {
      setMenuError("Could not update item availability.");
    } finally {
      setTogglingId(null);
    }
  };

  if (!token || !allowed) {
    return <Navigate to="/menu" />;
  }

  return (
    <div className="admin-content" style={{ maxWidth: 1000, margin: "0 auto" }}>
      <div className="admin-content-head">
        <div>
          <span className="auth-eyebrow">Kitchen</span>
          <h1>Chef Dashboard</h1>
        </div>
      </div>

      <div className="menu-categories" style={{ marginBottom: 28 }}>
        <button className={`chip ${tab === "orders" ? "chip-active" : ""}`} onClick={() => setTab("orders")}>
          Active Orders ({activeOrders.length})
        </button>
        <button className={`chip ${tab === "menu" ? "chip-active" : ""}`} onClick={() => setTab("menu")}>
          Menu Availability
        </button>
      </div>

      {tab === "orders" && (
        <>
          {ordersError && <div className="auth-alert">{ordersError}</div>}
          {ordersLoading ? (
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
                    <span className={`menu-badge ${statusColors[order.status]}`}>{order.status}</span>
                  </div>

                  <div className="order-summary-box">
                    {order.items.map((item) => (
                      <div key={item.id} className="order-summary-row">
                        <span>{item.item_name} × {item.quantity}</span>
                        <span>₹{item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {nextStatus(order.status) && (
                    <button
                      className="auth-submit"
                      style={{ maxWidth: 220, marginTop: 14 }}
                      disabled={updatingId === order.id}
                      onClick={() => handleAdvance(order)}
                    >
                      {updatingId === order.id ? "Updating…" : `Mark as ${nextStatus(order.status)}`}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "menu" && (
        <>
          <p style={{ color: "#9c8069", fontSize: 13, marginBottom: 16 }}>
            Toggle a dish off when you're out of stock — it'll disappear from customer ordering instantly.
          </p>
          {menuError && <div className="auth-alert">{menuError}</div>}
          {menuLoading ? (
            <p className="menu-empty">Loading menu…</p>
          ) : (
            <div className="menu-grid">
              {items.map((item) => (
                <div key={item.id} className="menu-card">
                  <div className="menu-card-top">
                    <span className="menu-card-category">{item.category}</span>
                    <span className={`menu-badge ${item.is_available ? "badge-in" : "badge-out"}`}>
                      {item.is_available ? "Available" : "Sold out"}
                    </span>
                  </div>
                  <h3>{item.name}</h3>
                  <button
                    className={item.is_available ? "menu-card-delete" : "menu-card-edit"}
                    style={{ width: "100%", marginTop: 12 }}
                    disabled={togglingId === item.id}
                    onClick={() => handleToggleAvailability(item)}
                  >
                    {togglingId === item.id
                      ? "…"
                      : item.is_available
                      ? "Mark sold out"
                      : "Mark available"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}