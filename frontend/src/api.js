const BASE_URL = process.env.REACT_APP_API_URL || '/tasks';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export const getTasks = (status = '') => request(status ? `?status=${status}` : '');
export const createTask = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const updateTask = (id, fields) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(fields) });
export const deleteTask = (id) => request(`/${id}`, { method: 'DELETE' });
export const reorderTasks = (sourceIndex, destIndex) =>
  request('/reorder', { method: 'PATCH', body: JSON.stringify({ sourceIndex, destIndex }) });
