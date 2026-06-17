const BASE_URL = 'http://localhost:5000';

const getToken = () => localStorage.getItem('adminToken') || '';

const authHeaders = () => ({
  'Authorization': `Bearer ${getToken()}`,
  'Content-Type': 'application/json',
});

const authFormHeaders = () => ({
  'Authorization': `Bearer ${getToken()}`,
});

// ── Generic helpers ──────────────────────────────────────────────────────────

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'API error');
  }
  return res.json();
}

// ── Admin API ────────────────────────────────────────────────────────────────

export const adminApi = {
  // AUTH
  login: (credentials: { username: string; password: string }) =>
    fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    }),

  // DASHBOARD
  getDashboard: () =>
    apiFetch('/api/admin/dashboard', { headers: authHeaders() }),

  // MENU
  getMenu: (): Promise<any[]> =>
    apiFetch('/api/admin/services', { headers: authHeaders() }).then(d => d.data || []),

  createMenuItem: (formData: FormData) =>
    fetch(`${BASE_URL}/api/admin/services`, {
      method: 'POST',
      headers: authFormHeaders(),
      body: formData,
    }).then(r => r.json()),

  updateMenuItem: (id: number, formData: FormData) =>
    fetch(`${BASE_URL}/api/admin/services/${id}`, {
      method: 'PUT',
      headers: authFormHeaders(),
      body: formData,
    }).then(r => r.json()),

  deleteMenuItem: (id: number) =>
    apiFetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),

  // GALLERY
  getGallery: (): Promise<any[]> =>
    apiFetch('/api/admin/gallery', { headers: authHeaders() }).then(d => d.data || []),

  uploadGalleryImage: (formData: FormData) =>
    fetch(`${BASE_URL}/api/admin/gallery`, {
      method: 'POST',
      headers: authFormHeaders(),
      body: formData,
    }).then(r => r.json()),

  deleteGalleryImage: (id: number) =>
    apiFetch(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),

  // TESTIMONIALS
  getTestimonials: (): Promise<any[]> =>
    apiFetch('/api/admin/testimonials', { headers: authHeaders() }).then(d => d.data || []),

  createTestimonial: (body: object) =>
    apiFetch('/api/admin/testimonials', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body),
    }),

  updateTestimonial: (id: number, body: object) =>
    apiFetch(`/api/admin/testimonials/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(body),
    }),

  toggleTestimonialApproval: (id: number, is_approved: boolean) =>
    apiFetch(`/api/admin/testimonials/${id}/approve`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ is_approved }),
    }),

  deleteTestimonial: (id: number) =>
    apiFetch(`/api/admin/testimonials/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    }),

  // BOOKINGS / ENQUIRIES
  getBookings: (filters?: { status?: string; date?: string }): Promise<any[]> => {
    const params = new URLSearchParams(filters as any).toString();
    return apiFetch(`/api/admin/bookings${params ? '?' + params : ''}`, {
      headers: authHeaders(),
    }).then(d => d.data || []);
  },

  updateBookingStatus: (id: number, status: string) =>
    apiFetch(`/api/admin/bookings/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    }),

  exportBookings: () =>
    fetch(`${BASE_URL}/api/admin/bookings/export`, {
      headers: authFormHeaders(),
    }),
};

export default adminApi;
