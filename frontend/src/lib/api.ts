const API = import.meta.env.VITE_API_BASE_URL as string | undefined;

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API) throw new Error("API is not configured. Set VITE_API_BASE_URL after starting the backend.");
  const token = sessionStorage.getItem("mendora.idToken");
  const response = await fetch(`${API.replace(/\/$/, "")}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`);
  return body as T;
}
