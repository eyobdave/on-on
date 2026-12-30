// Authentication Module (cookie-backed server session)
const Auth = {
  _cachedProfile: null,

  async login(username, password) {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (json && json.success && json.data) {
      this._cachedProfile = json.data;
    }
    return json;
  },

  async logout() {
    this._cachedProfile = null;
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    } catch (_) {}
    window.location.href = '/';
  },

  async fetchProfile(query = '') {
    const url = query ? `/api/profile?${query}` : '/api/profile';
    const res = await fetch(url, { cache: 'no-store', credentials: 'include' });
    if (res.status === 401 || res.status === 403) {
      this._cachedProfile = null;
      return null;
    }
    const json = await res.json();
    if (json && json.success && json.data) {
      this._cachedProfile = json.data;
      return json.data;
    }
    return null;
  },

  getStudentData() {
    return this._cachedProfile;
  },

  getUsername() {
    return this._cachedProfile?.biography?.username || this._cachedProfile?.biography?.studentId || '';
  },

  isLoggedIn() {
    return Boolean(this._cachedProfile);
  }
};
