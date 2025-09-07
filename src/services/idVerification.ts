const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "";

async function fetchBoolean(url: string): Promise<boolean> {
  const res = await fetch(url, {
    headers: { Accept: "application/json, text/plain, */*" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} al verificar ID`);
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const data = await res.json();
    return Boolean(data);
  }
  const txt = (await res.text()).trim();
  return /^true$/i.test(txt);
}

/** true si el ID YA existe (ocupado) */
export async function checkIdExists(id: string): Promise<boolean> {
  const safe = encodeURIComponent(id);
  return fetchBoolean(`${API_BASE}/bp/products/verification/${safe}`);
}

/** true si el ID está disponible (NO existe) */
const cache = new Map<string, boolean>();
export async function verifyIdAvailableHttp(id: string): Promise<boolean> {
  const key = id.trim().toLowerCase();
  if (!key) return true;
  if (cache.has(key)) return cache.get(key)!;
  try {
    const exists = await checkIdExists(key);
    const available = !exists;
    cache.set(key, available);
    return available;
  } catch {
    return false; // fuerza error de verificación
  }
}
