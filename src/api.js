const API_URL =
  process.env.REACT_APP_API_URL ||
  "http://localhost/Resource%20Booking/APIs/api.php";

const defaultMethods = {
  list: 'GET',
  get: 'GET',
  create: 'POST',
  update: 'PUT',
  delete: 'DELETE',
};

export async function apiRequest(table, action, options = {}) {
  const url = new URL(API_URL);
  url.searchParams.set('table', table);
  url.searchParams.set('action', action);

  if (options.id !== undefined) {
    url.searchParams.set('id', options.id);
  }

  Object.entries(options.query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value);
    }
  });

  const requestOptions = {
    method: options.method || defaultMethods[action],
    headers: {},
  };

  if (options.body !== undefined) {
    requestOptions.headers['Content-Type'] = 'application/json';
    requestOptions.body = JSON.stringify(options.body);
  }

  const response = await fetch(url.toString(), requestOptions);
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || `API request failed (${response.status})`);
  }

  return result.data;
}

export async function authRequest(action, body) {
  const url = new URL(API_URL);
  url.searchParams.set('table', 'auth');
  url.searchParams.set('action', action);

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || `Authentication failed (${response.status})`);
  }

  return result.data;
}
