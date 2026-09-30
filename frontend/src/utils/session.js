const SESSION_KEY = 'shopping-cart-session';

export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function isAdmin(session) {
  return Boolean(session?.user?.roles?.includes('ROLE_ADMIN'));
}
