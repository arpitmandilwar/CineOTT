import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Logo from "../../components/Logo.jsx";
import { useAuth } from "./AuthContext.jsx";
import { passwordError } from "../../utils/password.js";

const input = "mt-1 w-full rounded-xl border border-line bg-ink px-4 py-3 outline-none focus:border-gold";

export default function Login() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to="/admin/dashboard" replace />;

  async function submit(e) {
    e.preventDefault();
    const problem = passwordError(password);
    setError(problem || "");
    if (problem) return;
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,rgba(255,107,74,0.25),transparent_55%)] px-4">
      <form onSubmit={submit} className="w-full max-w-sm animate-rise rounded-3xl border border-line bg-surface p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-center text-2xl font-bold">Admin Login</h1>

        <label className="mt-6 block text-sm text-muted">
          Email
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </label>
        <label className="mt-4 block text-sm text-muted">
          Password
          <input type={show ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </label>
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="mt-2 text-xs text-gold">
          {show ? "Hide password" : "Show password"}
        </button>

        {error && <p role="alert" className="mt-4 text-sm text-flame">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary mt-6 flex w-full items-center justify-center gap-2 disabled:opacity-60">
          {loading && <span className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />}
          {loading ? "Logging in..." : "Login"}
        </button>
        <Link to="/" className="mt-5 block text-center text-sm text-muted hover:text-gold">← Back to Home</Link>
      </form>
    </main>
  );
}