import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";
import AdminSidebar from "../components/AdminSidebar";

function decodeRole(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).role;
  } catch {
    return null;
  }
}

const statusColors = {
  pending: "badge-out",
  preparing: "badge-out",
  ready: "badge-in",
  served: "badge-in",
  cancelled: "badge-out",
};

const STATUS_FILTERS = ["All", "pending", "preparing", "ready", "served", "cancelled"];

export default function AdminOrders() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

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

  useEffect(() => { loadOrders(); }, []);

  const counts = useMemo(() => {
    const base = { pending: 0, preparing: 0, ready: 0, served: 0, cancelled: 0 };
    orders.forEach((o) => {
      if (base[o.status] !== undefined) base[o.status] += 1;
    });
    return { ...base, total: orders.length };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (activeFilter === "All") return orders;
    return orders.filter((o) => o.status === activeFilter);
  }, [orders, activeFilter]);

  if (!token || role !== "admin") {
    return <Navigate to="/menu" />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        activeMenuTab=""
        onMenuTabClick={() => {}}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="admin-content">
        <div className="admin-content-head">
          <div>
            <span className="auth-eyebrow">Order Management</span>
            <h1>All Orders</h1>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <span className="stat-value">{counts.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.preparing}</span>
            <span className="stat-label">Preparing</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{counts.ready}</span>
            <span className="stat-label">Ready</span>
          </div>
          <div className="stat-card stat-card-success">
            <span className="stat-value">{counts.served}</span>
            <span className="stat-label">Served</span>
          </div>
          <div className="stat-card stat-card-danger">
            <span className="stat-value">{counts.cancelled}</span>
            <span className="stat-label">Cancelled</span>
          </div>
        </div>

        <div className="menu-categories" style={{ marginBottom: 24 }}>
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              className={`chip ${activeFilter === status ? "chip-active" : ""}`}
              onClick={() => setActiveFilter(status)}
            >
              {status === "All" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {error && <div className="auth-alert">{error}</div>}

        {loading ? (
          <p className="menu-empty">Loading orders…</p>
        ) : filteredOrders.length === 0 ? (
          <p className="menu-empty">No orders in this status.</p>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => (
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
      </main>
    </div>
  );
}