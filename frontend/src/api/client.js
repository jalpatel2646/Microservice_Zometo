const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: payload }),
};

export const ordersApi = {
  create: (payload, token) =>
    request("/api/orders", { method: "POST", body: payload, token }),
  list: (token) => request("/api/orders", { token }),
  getById: (id, token) => request(`/api/orders/${id}`, { token }),
  cancel: (id, token) =>
    request(`/api/orders/${id}/cancel`, { method: "PATCH", token }),
};

export const restaurantsApi = {
  list: () => request("/api/restaurants"),
  getById: (id) => request(`/api/restaurants/${id}`),
  create: (payload) =>
    request("/api/restaurants", { method: "POST", body: payload }),
  getFoods: (restaurantId) =>
    request(`/api/restaurants/${restaurantId}/foods`),
  createFood: (restaurantId, payload) =>
    request(`/api/restaurants/${restaurantId}/foods`, {
      method: "POST",
      body: payload,
    }),
};

export const ridersApi = {
  register: (payload) =>
    request("/api/riders/register", { method: "POST", body: payload }),
  login: (payload) =>
    request("/api/riders/login", { method: "POST", body: payload }),
  profile: (token) => request("/api/riders/profile", { token }),
  toggleOnline: (isOnline, token) =>
    request("/api/riders/online", {
      method: "PATCH",
      body: { isOnline },
      token,
    }),
  getRequests: (token) => request("/api/riders/requests", { token }),
  acceptRequest: (id, token) =>
    request(`/api/riders/requests/${id}/accept`, { method: "POST", token }),
  deliverRequest: (id, token) =>
    request(`/api/riders/requests/${id}/deliver`, { method: "POST", token }),
};
