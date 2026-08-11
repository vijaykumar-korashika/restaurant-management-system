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

export default function AdminCustomers() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const loadCustomers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/auth/users", { params: { role: "customer" } });
      setCustomers(res.data);
    } catch {
      setError("Couldn't load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCustomers(); }, []);

  const filtered = useMemo(() => {
    return customers.filter(
      (c) =>
        c.full_name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [customers, search]);

  const initials = (name) =>
    name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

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
            <span className="auth-eyebrow">People</span>
            <h1>Customers</h1>
          </div>
        </div>

        <div className="stat-grid" style={{ maxWidth: 200, marginBottom: 24 }}>
          <div className="stat-card">
            <span className="stat-value">{customers.length}</span>
            <span className="stat-label">Total Customers</span>
          </div>
        </div>

        <input
          className="menu-search"
          style={{ marginBottom: 24, maxWidth: 320 }}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <div className="auth-alert">{error}</div>}

        {loading ? (
          <p className="menu-empty">Loading customers…</p>
        ) : filtered.length === 0 ? (
          <p className="menu-empty">No customers found.</p>
        ) : (
          <div className="customer-list">
            {filtered.map((c) => (
              <div key={c.id} className="customer-row">
                <div className="profile-avatar profile-avatar-lg">{initials(c.full_name)}</div>
                <div className="customer-row-info">
                  <p className="profile-name">{c.full_name}</p>
                  <p className="profile-email">{c.email}</p>
                </div>
                <span className={`menu-badge ${c.is_active ? "badge-in" : "badge-out"}`}>
                  {c.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}