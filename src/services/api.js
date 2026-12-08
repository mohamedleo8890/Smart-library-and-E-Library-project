const API_URL = "https://smart-library-and-e-library-project-opal.vercel.app/api";

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("smartLibraryToken");

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const api = {
  // Authentication
  register: (userData) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  getCurrentUser: () =>
    apiRequest("/auth/me"),

  updateProfile: (userData) =>
    apiRequest("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(userData),
    }),

  // Library
  getLibraryData: () =>
    apiRequest("/library/data"),

  // Books
  addBook: (book) =>
    apiRequest("/library/books", {
      method: "POST",
      body: JSON.stringify(book),
    }),

  updateBook: (id, book) =>
    apiRequest(`/library/books/${id}`, {
      method: "PUT",
      body: JSON.stringify(book),
    }),

  deleteBook: (id) =>
    apiRequest(`/library/books/${id}`, {
      method: "DELETE",
    }),

  // Favorites
  toggleFavorite: (bookId) =>
    apiRequest(`/library/favorites/${bookId}`, {
      method: "POST",
    }),

  // Reservations
  addReservation: (bookId) =>
    apiRequest(`/library/reservations/${bookId}`, {
      method: "POST",
    }),

  cancelReservation: (id) =>
    apiRequest(`/library/reservations/${id}`, {
      method: "DELETE",
    }),

  approveReservation: (id) =>
    apiRequest(`/library/reservations/${id}/approve`, {
      method: "POST",
    }),

  // Borrowings
  returnBook: (id) =>
    apiRequest(`/library/borrowings/${id}/return`, {
      method: "PATCH",
    }),

  submitReview: (id, review) =>
    apiRequest(`/library/borrowings/${id}/review`, {
      method: "POST",
      body: JSON.stringify(review),
    }),
};
