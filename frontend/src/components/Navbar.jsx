import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import ProfileMenu from "./ProfileMenu";

function decodeRole(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).role;
  } catch {
    return null;
  }
}

export default function Navbar() {
  const location = useLocation();
  const token = localStorage.getItem("token");
  const { totalItems } = useCart();
  const role = token ? decodeRole(token) : null;

  const hideNavbar = location.pathname === "/login" || location.pathname === "/register";
  if (hideNavbar) return null;

  return (
    <nav className="navbar">
      <Link to="/menu" className="navbar-brand">
        <span className="navbar-mark">✦</span> DineFlow
      </Link>
      <div className="navbar-links">
        <Link to="/menu" className={location.pathname === "/menu" ? "active" : ""}>
          Menu
        </Link>
        {token && (
          <Link to="/cart" className={location.pathname === "/cart" ? "active" : ""}>
            Cart{totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>
        )}
        {token && (
          <Link to="/orders" className={location.pathname === "/orders" ? "active" : ""}>
            My Orders
          </Link>
        )}
        {token && ["admin", "waiter"].includes(role) && (
          <Link to="/kitchen" className={location.pathname === "/kitchen" ? "active" : ""}>
            Kitchen
          </Link>
        )}
        {token && ["admin", "chef"].includes(role) && (
          <Link to="/chef" className={location.pathname === "/chef" ? "active" : ""}>
            Chef
          </Link>
        )}
        {token && role === "admin" && (
          <Link to="/admin" className={location.pathname === "/admin" ? "active" : ""}>
            Admin
          </Link>
        )}
        {token ? (
          <ProfileMenu />
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="navbar-cta">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}