import axios from "axios";

// All our API routes live under /api, so we set that as the base.
// This lets components call api.get("/expenses") instead of
// axios.get("/api/expenses") everywhere.
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Centralized error handling: unwrap the server's error message
// so components can just do `catch (err) { toast.error(err.message) }`.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;
