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

export default function AdminChefs() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadChefs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/auth/users", { params: { role: "chef" } });
      setChefs(res.data);
    } catch {
      setError("Couldn't load chefs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadChefs(); }, []);

  const filtered = useMemo(() => {
    return chefs.filter(
      (c) =>
        c.full_name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [chefs, search]);

  const initials = (name) =>
    name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const handleToggleActive = async (chef) => {
    setTogglingId(chef.id);
    try {
      await api.patch(`/api/auth/users/${chef.id}/active`, null, {
        params: { is_active: !chef.is_active },
      });
      loadChefs();
    } catch {
      setError("Could not update status.");
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = chefs.filter((c) => c.is_active).length;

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
            <span className="auth-eyebrow">Staff</span>
            <h1>Chefs</h1>
          </div>
        </div>

        <div className="stat-grid" style={{ maxWidth: 420, marginBottom: 24 }}>
          <div className="stat-card">
            <span className="stat-value">{chefs.length}</span>
            <span className="stat-label">Total Chefs</span>
          </div>
          <div className="stat-card stat-card-success">
            <span className="stat-value">{activeCount}</span>
            <span className="stat-label">Active</span>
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
          <p className="menu-empty">Loading chefs…</p>
        ) : filtered.length === 0 ? (
          <p className="menu-empty">No chefs found.</p>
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
                  {c.is_active ? "Active" : "Suspended"}
                </span>
                <button
                  className={c.is_active ? "menu-card-delete" : "menu-card-edit"}
                  style={{ marginLeft: 12 }}
                  disabled={togglingId === c.id}
                  onClick={() => handleToggleActive(c)}
                >
                  {togglingId === c.id ? "…" : c.is_active ? "Suspend" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}