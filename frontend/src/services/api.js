const API_URL = import.meta.env.VITE_API_URL;

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body && {
        "Content-Type": "application/json",
      }),
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || "Terjadi kesalahan pada server.");

    error.errors = result.errors || {};
    error.status = response.status;

    throw error;
  }

  return result;
}

export const api = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return request(`/products${query ? `?${query}` : ""}`);
  },

  getProduct: (id) => request(`/products/${id}`),

  createProduct: (data) =>
    request("/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateProduct: (id, data) =>
    request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteProduct: (id) =>
    request(`/products/${id}`, {
      method: "DELETE",
    }),

  getCategories: () => request("/categories"),

  checkout: (data) =>
    request("/checkout", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getOrders: () => request("/orders"),

  getOrder: (id) => request(`/orders/${id}`),
};
