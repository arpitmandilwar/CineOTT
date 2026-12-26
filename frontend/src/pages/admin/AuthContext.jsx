import { createContext, useContext, useEffect, useState } from "react";
import { apiGet, apiSend, setCsrfToken } from "../../services/api.js";
import StatusMessage from "../../components/StatusMessage.jsx";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined means still checking
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  function signIn(data) {
    setCsrfToken(data.csrfToken);
    setUser(data);
  }

  useEffect(() => {
    const expired = () => {
      setCsrfToken("");
      setUser(null);
    };
    window.addEventListener("auth:expired", expired);
    setError("");
    apiGet("/auth/me")
      .then(({ data }) => signIn(data))
      .catch((err) => (err.status === 401 ? setUser(null) : setError(err.message)));
    return () => window.removeEventListener("auth:expired", expired);
  }, [attempt]);

  async function login(email, password) {
    const { data } = await apiSend("POST", "/auth/login", { email, password });
    signIn(data);
  }

    async function logout() {
    await apiSend("POST", "/auth/logout");
    // A full page load to Home also clears everything held in memory
    window.location.replace("/");
  }

  if (error) return <StatusMessage message={error} onRetry={() => setAttempt((n) => n + 1)} />;
  if (user === undefined) return <p className="p-10 text-center text-muted">Checking your session...</p>;

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}