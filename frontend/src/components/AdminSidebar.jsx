import { NavLink } from "react-router-dom";

const menuTabs = ["All Items", "Food", "Drinks", "Fast Food", "Desserts", "Special Items"];

export default function AdminSidebar({ activeMenuTab, onMenuTabClick, menuOpen, setMenuOpen }) {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <span className="navbar-mark">✦</span> Admin
      </div>

      <nav className="admin-nav">
        <NavLink to="/admin" end className="admin-nav-item">Dashboard</NavLink>

        <button
          className="admin-nav-item admin-nav-group"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          Menu <span className="admin-nav-caret">{menuOpen ? "▾" : "▸"}</span>
        </button>
        {menuOpen && (
          <div className="admin-submenu">
            {menuTabs.map((tab) => (
              <button
                key={tab}
                className={`admin-submenu-item ${activeMenuTab === tab ? "active" : ""}`}
                onClick={() => onMenuTabClick(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        <NavLink to="/admin/orders" className="admin-nav-item">Orders</NavLink>
        <NavLink to="/admin/customers" className="admin-nav-item">Customers</NavLink>
        <NavLink to="/admin/waiters" className="admin-nav-item">Waiters</NavLink>
        <NavLink to="/admin/chefs" className="admin-nav-item">Chefs</NavLink>
        <NavLink to="/admin/tables" className="admin-nav-item">Tables</NavLink>
        <span className="admin-nav-item admin-nav-disabled">Payments</span>
        <span className="admin-nav-item admin-nav-disabled">Reports</span>
      </nav>
    </aside>
  );
}