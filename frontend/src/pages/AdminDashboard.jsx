import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";
import AdminSidebar from "../components/AdminSidebar";

const CATEGORIES = ["Food", "Drinks", "Fast Food", "Desserts", "Special Items"];

function decodeRole(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).role;
  } catch {
    return null;
  }
}

const emptyForm = { name: "", category: CATEGORIES[0], price: "", description: "", is_available: true };

export default function AdminDashboard() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;

  const [menuOpen, setMenuOpen] = useState(true);
  const [activeMenuTab, setActiveMenuTab] = useState("All Items");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add form
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit modal
  const [editingItem, setEditingItem] = useState(null); // holds the item being edited, or null
  const [editForm, setEditForm] = useState(emptyForm);
  const [editError, setEditError] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete confirmation
  const [deletingItem, setDeletingItem] = useState(null); // item pending delete confirmation
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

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

  const filteredItems = useMemo(() => {
    if (activeMenuTab === "All Items") return items;
    return items.filter((item) => item.category === activeMenuTab);
  }, [items, activeMenuTab]);

  // ---------- Add ----------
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
      setForm(emptyForm);
      setShowForm(false);
      loadMenu();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Could not add item.");
    } finally {
      setSubmitting(false);
    }
  };

  // ---------- Edit ----------
  const openEdit = (item) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description || "",
      is_available: item.is_available,
    });
    setEditError("");
  };

  const closeEdit = () => {
    setEditingItem(null);
    setEditError("");
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm({ ...editForm, [name]: type === "checkbox" ? checked : value });
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    setEditError("");
    setEditSubmitting(true);
    try {
      await api.put(`/api/menu/${editingItem.id}`, {
        ...editForm,
        price: parseFloat(editForm.price),
      });
      closeEdit();
      loadMenu();
    } catch (err) {
      setEditError(err.response?.data?.detail || "Could not update item.");
    } finally {
      setEditSubmitting(false);
    }
  };

  // ---------- Delete ----------
  const openDelete = (item) => {
    setDeletingItem(item);
    setDeleteError("");
  };

  const closeDelete = () => {
    setDeletingItem(null);
    setDeleteError("");
  };

  const handleDeleteItem = async () => {
    setDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/api/menu/${deletingItem.id}`);
      closeDelete();
      loadMenu();
    } catch (err) {
      setDeleteError(err.response?.data?.detail || "Could not delete item.");
      setDeleting(false);
    }
  };

  // Guard: only admins can see this page
  if (!token || role !== "admin") {
    return <Navigate to="/menu" />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        activeMenuTab={activeMenuTab}
        onMenuTabClick={setActiveMenuTab}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="admin-content">
        <div className="admin-content-head">
          <div>
            <span className="auth-eyebrow">Menu Management</span>
            <h1>{activeMenuTab}</h1>
          </div>
          <button className="menu-add-btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Close" : "+ Add item"}
          </button>
        </div>

        {showForm && (
          <form className="menu-form" onSubmit={handleAddItem}>
            {formError && <div className="auth-alert">{formError}</div>}
            <div className="menu-form-grid">
              <input name="name" placeholder="Dish name" value={form.name} onChange={handleFormChange} required />
              <select name="category" value={form.category} onChange={handleFormChange} required>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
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
          <p className="menu-empty">Loading…</p>
        ) : filteredItems.length === 0 ? (
          <p className="menu-empty">No items in this category yet.</p>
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
                <div className="menu-card-price">₹{item.price}</div>

                <div className="menu-card-actions">
                  <button className="menu-card-edit" onClick={() => openEdit(item)}>Edit</button>
                  <button className="menu-card-delete" onClick={() => openDelete(item)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ---------- Edit Modal ---------- */}
      {editingItem && (
        <div className="modal-overlay" onClick={closeEdit}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>Edit item</h2>
            {editError && <div className="auth-alert">{editError}</div>}
            <form onSubmit={handleUpdateItem} className="modal-form">
              <div className="field">
                <label>Dish name</label>
                <input name="name" value={editForm.name} onChange={handleEditChange} required />
              </div>
              <div className="field">
                <label>Category</label>
                <select name="category" value={editForm.category} onChange={handleEditChange} required>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Price</label>
                <input name="price" type="number" step="0.01" value={editForm.price} onChange={handleEditChange} required />
              </div>
              <div className="field">
                <label>Description</label>
                <input name="description" value={editForm.description} onChange={handleEditChange} />
              </div>
              <label className="modal-checkbox">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={editForm.is_available}
                  onChange={handleEditChange}
                />
                Available
              </label>

              <div className="modal-actions">
                <button type="button" className="navbar-logout" onClick={closeEdit}>Cancel</button>
                <button type="submit" className="auth-submit" disabled={editSubmitting} style={{ maxWidth: 160 }}>
                  {editSubmitting ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Delete Confirmation ---------- */}
      {deletingItem && (
        <div className="modal-overlay" onClick={closeDelete}>
          <div className="modal-box modal-box-small" onClick={(e) => e.stopPropagation()}>
            <h2>Delete "{deletingItem.name}"?</h2>
            <p className="modal-warning">This can't be undone.</p>
            {deleteError && <div className="auth-alert">{deleteError}</div>}
            <div className="modal-actions">
              <button className="navbar-logout" onClick={closeDelete}>Cancel</button>
              <button className="menu-card-delete-confirm" onClick={handleDeleteItem} disabled={deleting}>
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}