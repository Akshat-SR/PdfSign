const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

async function parseError(response) {
  try {
    const data = await response.json();
    if (data?.detail) {
      return data.detail;
    }
    if (data?.message) {
      return data.message;
    }
  } catch {
    return `Request failed with status ${response.status}`;
  }
  return `Request failed with status ${response.status}`;
}

export async function apiRequest(path, { method = "GET", body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export function toAbsoluteUrl(url) {
  if (!url) {
    return "";
  }
  if (url.startsWith("http")) {
    return url;
  }
  return `${BASE_URL}${url}`;
}

export { BASE_URL };

