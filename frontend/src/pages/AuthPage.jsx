import { motion } from "framer-motion";
import { Building2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const AuthPage = () => {
  const [mode, setMode] = useState("login");
  const [adminMode, setAdminMode] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      if (mode === "register") {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password, adminMode });
      }
      navigate(location.state?.from || (adminMode ? "/admin" : "/"));
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Unable to complete authentication.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="auth-page">
      <motion.form
        className="auth-panel"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="auth-icon">
          {adminMode ? <LockKeyhole size={28} /> : <Building2 size={28} />}
        </div>
        <span className="section-kicker">{adminMode ? "Dealer Workspace" : "Client Access"}</span>
        <h1>{mode === "register" ? "Create your LuxSpace account" : "Welcome back"}</h1>

        <div className="segmented wide">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setAdminMode(false);
            }}
          >
            Register
          </button>
        </div>

        {mode === "login" && (
          <label className="toggle-row">
            <input type="checkbox" checked={adminMode} onChange={(event) => setAdminMode(event.target.checked)} />
            Admin dealer login
          </label>
        )}

        {mode === "register" && (
          <>
            <label>
              Full name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              Phone
              <input name="phone" value={form.phone} onChange={handleChange} required />
            </label>
          </>
        )}

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={8} />
        </label>

        {error && <div className="form-error">{error}</div>}

        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? "Please wait..." : mode === "register" ? "Create account" : "Enter LuxSpace"}
        </button>
      </motion.form>
    </section>
  );
};

export default AuthPage;
