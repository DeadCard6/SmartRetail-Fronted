const API_URL = 'http://localhost:8000/api';

// ── Helpers de localStorage ───────────────────────────────────
export const getAccessToken  = () => localStorage.getItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');

export function saveTokens(access: string, refresh: string) {
  localStorage.setItem('access_token',  access);
  localStorage.setItem('refresh_token', refresh);
}

export function clearTokens() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('username');
  localStorage.removeItem('rol');
}


// ── Fetch con refresh automático ──────────────────────────────
export async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getAccessToken()}`,
    ...options.headers,
  };

  let res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  // Si el access token expiró, intentar renovarlo
  if (res.status === 401) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      window.location.href = '/login';
      return res;
    }

    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!refreshRes.ok) {
      clearTokens();
      window.location.href = '/login';
      return res;
    }

    const data = await refreshRes.json();
    saveTokens(data.access_token, data.refresh_token);
    localStorage.setItem('username', data.username);
    localStorage.setItem('rol', data.rol);

    // Reintentar la petición original con el nuevo token
    res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        'Authorization': `Bearer ${data.access_token}`,
      },
    });
  }

  return res;
}


// ── Auth ──────────────────────────────────────────────────────
export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail ?? 'Error al iniciar sesión');
  }

  const data = await res.json();
  saveTokens(data.access_token, data.refresh_token);
  localStorage.setItem('username', data.username);
  localStorage.setItem('rol', data.rol);
  return data;
}

export async function logout() {
  const refreshToken = getRefreshToken();
  if (refreshToken) {
    await fetch(`${API_URL}/auth/logout`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ refresh_token: refreshToken }),
    }).catch(() => {});
  }
  clearTokens();
  window.location.href = '/login';
}