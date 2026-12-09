const API_BASE = '/api';

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  }

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () =>
    request('/auth/logout', {
      method: 'POST',
    }),
  me: () => request('/auth/me'),
};

export const musicApi = {
  getAllMusics: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.genre && params.genre !== 'All') qs.set('genre', params.genre);
    if (params.sort) qs.set('sort', params.sort);
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.skip) qs.set('skip', String(params.skip));
    const query = qs.toString();
    return request(`/music/${query ? `?${query}` : ''}`);
  },
  getAllAlbums: () => request('/music/albums'),
  getAlbumById: (albumId) => request(`/music/albums/${albumId}`),
  getMyUploads: () => request('/music/my'),
  uploadMusic: (formData) =>
    request('/music/upload', {
      method: 'POST',
      body: formData,
    }),
  createAlbum: (payload) =>
    request('/music/album', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateMusic: (musicId, payload) =>
    request(`/music/${musicId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  updateAlbum: (albumId, payload) =>
    request(`/music/albums/${albumId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  toggleLike: (musicId) =>
    request(`/music/${musicId}/like`, {
      method: 'POST',
    }),
  recordPlay: (musicId) =>
    request(`/music/${musicId}/play`, {
      method: 'POST',
    }),
  deleteMusic: (musicId) =>
    request(`/music/${musicId}`, {
      method: 'DELETE',
    }),
  deleteAlbum: (albumId) =>
    request(`/music/albums/${albumId}`, {
      method: 'DELETE',
    }),
};

export const playlistApi = {
  getAll: () => request('/playlists'),
  getById: (playlistId) => request(`/playlists/${playlistId}`),
  create: (payload) =>
    request('/playlists', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (playlistId, payload) =>
    request(`/playlists/${playlistId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  addTrack: (playlistId, musicId) =>
    request(`/playlists/${playlistId}/tracks`, {
      method: 'POST',
      body: JSON.stringify({ musicId }),
    }),
  removeTrack: (playlistId, musicId) =>
    request(`/playlists/${playlistId}/tracks/${musicId}`, {
      method: 'DELETE',
    }),
  remove: (playlistId) =>
    request(`/playlists/${playlistId}`, {
      method: 'DELETE',
    }),
};
