const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const SERVER_BASE_URL = API_BASE_URL.replace(/\/api(?:\/v\d+)?\/?$/, "");

export function resolveMediaUrl(path) {
  if (!path) {
    return "";
  }

  const normalizedValue = String(path).trim().replace(/\\/g, "/");

  if (
    normalizedValue.startsWith("http://") ||
    normalizedValue.startsWith("https://") ||
    normalizedValue.startsWith("data:") ||
    normalizedValue.startsWith("blob:")
  ) {
    return normalizedValue;
  }

  if (normalizedValue.startsWith("//")) {
    return `https:${normalizedValue}`;
  }

  const normalizedPath = normalizedValue.startsWith("/")
    ? normalizedValue
    : `/${normalizedValue}`;

  return `${SERVER_BASE_URL}${normalizedPath}`;
}
