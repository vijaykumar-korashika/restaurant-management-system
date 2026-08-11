import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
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
      const res = await api.post("/api/auth/login", form);
      localStorage.setItem("token", res.data.access_token);
      navigate("/menu");
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.detail || "Invalid email or password.");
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
    <div className="auth-screen auth-screen-reverse">
      <main className="auth-panel">
        <form onSubmit={handleSubmit} className="auth-card" noValidate>
          <div className="auth-card-head">
            <h2>Welcome back</h2>
            <p>Sign in to continue to your table.</p>
          </div>

          {error && <div className="auth-alert" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} placeholder="you@example.com" onChange={handleChange} autoComplete="email" required />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" value={form.password} placeholder="Enter your password" onChange={handleChange} autoComplete="current-password" required />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </main>

      <aside className="auth-brand">
        <div className="auth-brand-content">
          <span className="auth-eyebrow">Est. Reservations</span>
          <h1>Welcome back to the table.</h1>
          <p>
            Sign in to browse the menu, track your orders, and pick up
            right where you left off.
          </p>
        </div>
        <div className="auth-brand-quote">
          <p>&ldquo;Cooking is like love — it should be entered into with abandon.&rdquo;</p>
        </div>
      </aside>
    </div>
  );
}