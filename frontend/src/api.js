export const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://gpaget.onrender.com";
export const AUTH_TOKEN_KEY = "jwt_token";

function notifyAuthChange() {
  window.dispatchEvent(new Event("auth-changed"));
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  notifyAuthChange();
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  notifyAuthChange();
}

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiRequest(path, method = "GET", body = null, isForm = false) {
  const headers = isForm
    ? { ...authHeaders() }
    : { "Content-Type": "application/json", ...authHeaders() };

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : null,
  });

  if (response.status === 401) {
    clearAuthToken();
  }

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    throw new Error(data.message || "API Error");
  }

  return data;
}
