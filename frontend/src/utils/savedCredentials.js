const STORAGE_KEY = "elearning_saved_credentials";

const DEV_ADMIN_EMAIL = import.meta.env.VITE_DEV_ADMIN_EMAIL || "";
const DEV_ADMIN_PASSWORD = import.meta.env.VITE_DEV_ADMIN_PASSWORD || "";

const DEFAULT_ADMIN =
  DEV_ADMIN_EMAIL && DEV_ADMIN_PASSWORD
    ? {
        email: DEV_ADMIN_EMAIL,
        password: DEV_ADMIN_PASSWORD,
        name: "Admin",
        role: "admin",
      }
    : null;

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

export function getSavedCredentials(role) {
  let list = readAll();
  // Ensure optional dev admin suggestion (from .env) is available in Admin mode if not dismissed
  const hasAdmin = list.some((item) => item.role === "admin");
  const dismissedDefaultAdmin = localStorage.getItem("elearning_dismissed_default_admin") === "1";
  if (DEFAULT_ADMIN && !hasAdmin && !dismissedDefaultAdmin) {
    list = [DEFAULT_ADMIN, ...list];
    writeAll(list);
  }
  return role ? list.filter((item) => item.role === role) : list;
}

export function saveCredential({ email, password, name, role }) {
  if (!email || !password || !role) return;
  const normalizedEmail = email.trim().toLowerCase();
  const list = readAll().filter(
    (item) => !(item.email.toLowerCase() === normalizedEmail && item.role === role)
  );
  list.unshift({
    email: email.trim(),
    password,
    name: name || email.trim().split("@")[0],
    role,
    savedAt: Date.now(),
  });
  // Keep up to 10 recent accounts
  writeAll(list.slice(0, 10));
}

export function removeSavedCredential(email, role) {
  const normalizedEmail = email.toLowerCase();
  if (DEFAULT_ADMIN && role === "admin" && normalizedEmail === DEFAULT_ADMIN.email.toLowerCase()) {
    localStorage.setItem("elearning_dismissed_default_admin", "1");
  }
  const list = readAll().filter(
    (item) => !(item.email.toLowerCase() === normalizedEmail && item.role === role)
  );
  writeAll(list);
}
