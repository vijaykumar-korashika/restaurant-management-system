import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function Register() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "customer",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/api/auth/register", form);
      navigate("/login");
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.detail || "Registration failed.");
      } else if (err.request) {
        setError("Could not reach the server. Is the backend running?");
      } else {
        setError("Unexpected error: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <aside className="auth-brand">
        <div className="auth-brand-content">
          <span className="auth-eyebrow">Est. Reservations</span>
          <h1>Join the table.</h1>
          <p>
            Create an account to reserve tables, order ahead, and track
            everything from the kitchen to your plate.
          </p>
        </div>
        <div className="auth-brand-quote">
          <p>&ldquo;Good food is the foundation of genuine happiness.&rdquo;</p>
        </div>
      </aside>

      <main className="auth-panel">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <div className="auth-card-head">
            <h2>Create your account</h2>
            <p>It only takes a minute.</p>
          </div>

          {error && <div className="auth-alert" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor="full_name">Full name</label>
            <input id="full_name" name="full_name" value={form.full_name} placeholder="Ananya Rao" onChange={handleChange} autoComplete="name" required />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} placeholder="you@example.com" onChange={handleChange} autoComplete="email" required />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} placeholder="At least 8 characters" onChange={handleChange} autoComplete="new-password" required />
          </div>

          <div className="field">
            <label htmlFor="role">I am joining as</label>
            <select id="role" name="role" value={form.role} onChange={handleChange}>
              <option value="customer">Customer</option>
              <option value="waiter">Waiter</option>
              <option value="chef">Chef</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </main>
    </div>
  );
}