const getBaseBackendPath = () => {
  const path = window.location.pathname;
  if (path.startsWith('/interenship')) {
    return '/interenship/backend/';
  }
  return '/backend/';
};

export const FILE_BASE = import.meta.env.DEV
  ? 'http://localhost:8000/'
  : getBaseBackendPath();

export const API_BASE = `${FILE_BASE}api`;


export const getAuthToken = () => sessionStorage.getItem('token');
export const setAuthToken = (token) => {
  if (token) sessionStorage.setItem('token', token);
  else sessionStorage.removeItem('token');
};

export async function apiFetch(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...options.headers,
  };

  // Do not set Content-Type header if body is FormData (let browser set it with boundaries)
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  } else if (!options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    setAuthToken(null);
    // Redirect if they aren't on public pages
    const path = window.location.pathname;
    if (path !== '/dashboard' && path !== '/student-registration' && !path.startsWith('/verify')) {
      window.location.href = '/dashboard';
    }
  }

  return response;
}
