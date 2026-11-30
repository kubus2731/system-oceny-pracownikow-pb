import { apiRequest } from "./api";

export async function login(email, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    skipAuth: true,
  });

  localStorage.setItem("token", data.token);

  return data;
}

export function logout() {
  localStorage.removeItem("token");
}

// Odczytuje payload tokenu JWT (bez weryfikacji podpisu). Podpis weryfikuje
// backend; tutaj role służą wyłącznie do sterowania widocznością UI.
function decodeJwtPayload(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    const base64Url = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64Url.padEnd(
      base64Url.length + ((4 - (base64Url.length % 4)) % 4),
      "="
    );

    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

// Role bieżącego użytkownika zakodowane w tokenie JWT (claim "roles").
export function getCurrentUserRoles() {
  const token = localStorage.getItem("token");
  if (!token) {
    return [];
  }

  const payload = decodeJwtPayload(token);
  const roles = payload?.roles;

  if (!Array.isArray(roles)) {
    return [];
  }

  return roles.filter((role) => typeof role === "string");
}

export function hasRole(role) {
  return getCurrentUserRoles().includes(role);
}
