import { localApi } from "./localApi";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
      ...options,
    });
  } catch (_networkError) {
    throw new Error("Cannot reach the backend API. Start the backend and refresh the page.");
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed." }));
    if (response.status === 404) {
      throw new Error("Backend API route not found. Make sure the frontend is running through Vite with the API proxy enabled.");
    }

    throw new Error(error.error || "Request failed.");
  }

  return response.json();
}

const remoteApi = {
  getGraph: () => request("/graph"),
  setStart: (nodeId) =>
    request("/set-start", {
      method: "POST",
      body: JSON.stringify({ nodeId }),
    }),
  getLocation: (payload) =>
    request("/get-location", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getPath: (payload) =>
    request("/get-path", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// VITE_STATIC=1 builds a version that needs no server.
export const api = import.meta.env.VITE_STATIC ? localApi : remoteApi;
