import { useEffect, useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

function decodeRole(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.role;
  } catch {
    return null;
  }
}

export default function Menu() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", price: "", description: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;
  const isAdmin = role === "admin";
  const { addToCart } = useCart();

  const loadMenu = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/menu/");
      setItems(res.data);
    } catch {
      setError("Couldn't load the menu right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMenu(); }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category))).filter(Boolean);
    return ["All", ...unique];
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [items, activeCategory, search]);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddItem = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/api/menu/", {
        ...form,
        price: parseFloat(form.price),
        is_available: true,
      });
      setForm({ name: "", category: "", price: "", description: "" });
      setShowForm(false);
      loadMenu();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Could not add item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="menu-page">
      <div className="menu-hero">
        <span className="auth-eyebrow">Today's Selection</span>
        <h1>Our Menu</h1>
        <p>Seasonal ingredients, crafted daily by our kitchen.</p>
      </div>

      <div className="menu-toolbar">
        <input
          className="menu-search"
          placeholder="Search dishes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="menu-categories">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`chip ${activeCategory === cat ? "chip-active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        {isAdmin && (
          <button className="menu-add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close" : "+ Add item"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form className="menu-form" onSubmit={handleAddItem}>
          {formError && <div className="auth-alert">{formError}</div>}
          <div className="menu-form-grid">
            <input name="name" placeholder="Dish name" value={form.name} onChange={handleFormChange} required />
            <input name="category" placeholder="Category" value={form.category} onChange={handleFormChange} required />
            <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={handleFormChange} required />
            <input name="description" placeholder="Short description" value={form.description} onChange={handleFormChange} />
          </div>
          <button type="submit" className="auth-submit" disabled={submitting} style={{ maxWidth: 200 }}>
            {submitting ? "Saving…" : "Save item"}
          </button>
        </form>
      )}

      {error && <div className="auth-alert">{error}</div>}

      {loading ? (
        <p className="menu-empty">Loading menu…</p>
      ) : filteredItems.length === 0 ? (
        <p className="menu-empty">No dishes match here yet.</p>
      ) : (
        <div className="menu-grid">
          {filteredItems.map((item) => (
            <div key={item.id} className="menu-card">
              <div className="menu-card-top">
                <span className="menu-card-category">{item.category}</span>
                <span className={`menu-badge ${item.is_available ? "badge-in" : "badge-out"}`}>
                  {item.is_available ? "Available" : "Sold out"}
                </span>
              </div>
              <h3>{item.name}</h3>
              {item.description && <p className="menu-card-desc">{item.description}</p>}
              <div className="menu-card-bottom">
                <div className="menu-card-price">₹{item.price}</div>
                {item.is_available && (
                  <button className="menu-card-add" onClick={() => addToCart(item)}>
                    Add
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}