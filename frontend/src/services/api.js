const API_URL = import.meta.env.VITE_API_URL || "/api";
let csrfToken = ""; // kept in memory only, never in localStorage

export const setCsrfToken = (token) => (csrfToken = token);

async function request(path, { signal, method = "GET", data } = {}) {
  const timeout = AbortSignal.timeout(75000); // a sleeping free server takes about a minute
  const headers = {};
  if (data) headers["Content-Type"] = "application/json";
  if (method !== "GET" && csrfToken) headers["X-CSRF-Token"] = csrfToken;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: data ? JSON.stringify(data) : undefined,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the server. Please try again in a minute.");
  }

  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    const error = new Error(body?.message || "The server is starting up or unavailable. Please try again in a minute.");
    error.status = response.status;
    error.errors = body?.errors;
    if (response.status === 401 && path !== "/auth/login") window.dispatchEvent(new Event("auth:expired"));
    throw error;
  }
  return body;
}

export const apiGet = (path, signal) => request(path, { signal });
export const apiSend = (method, path, data) => request(path, { method, data });