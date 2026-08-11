import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get("/api/auth/me");
        setUser(res.data);
      } catch {
        // ignore silently, dropdown just won't show details
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const initials = user?.full_name
    ? user.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <div className="profile-menu" ref={menuRef}>
      <button className="profile-avatar" onClick={() => setOpen(!open)}>
        {initials}
      </button>

      {open && (
        <div className="profile-dropdown">
          {loading ? (
            <p className="profile-loading">Loading…</p>
          ) : user ? (
            <>
              <div className="profile-dropdown-head">
                <div className="profile-avatar profile-avatar-lg">{initials}</div>
                <div>
                  <p className="profile-name">{user.full_name}</p>
                  <p className="profile-email">{user.email}</p>
                </div>
              </div>
              <div className="profile-dropdown-role">
                <span className="menu-badge badge-in">{user.role}</span>
              </div>
              <button className="profile-logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <p className="profile-loading">Could not load profile.</p>
          )}
        </div>
      )}
    </div>
  );
}