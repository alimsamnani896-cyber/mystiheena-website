import type {
  AdminReview,
  AvailabilityPayload,
  BookingItem,
  BookingPackageItem,
  GalleryItem,
  InquiryItem,
  PractitionerPortrait,
  PublicReview,
  ServiceCategoryItem,
  ServiceItem,
  SpellBookingItem,
  SpellBookingStatus,
  TarotBookingItem,
  TarotBookingStatus,
} from '../types';

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, options);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function authHeaders(token: string, extra: Record<string, string> = {}): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    ...extra,
  };
}

export const api = {
  // Public
  getServices: () =>
    requestJson<{
      categories: ServiceCategoryItem[];
      services: ServiceItem[];
      packages: BookingPackageItem[];
    }>('/api/services'),
  getSiteMedia: () =>
    requestJson<{ practitionerPortrait: PractitionerPortrait | null }>('/api/site-media'),
  getGallery: () => requestJson<{ items: GalleryItem[] }>('/api/gallery'),
  getReviews: () => requestJson<{ reviews: PublicReview[] }>('/api/reviews'),
  submitReview: (payload: {
    customer_name: string;
    rating: number;
    service_name: string;
    review_text: string;
    website?: string;
  }) =>
    requestJson<{ review: PublicReview; message: string }>('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  submitInquiry: (payload: {
    full_name: string;
    contact_info: string;
    interested_service: string;
    message: string;
  }) =>
    requestJson<{ id: number; message: string }>('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getAvailability: (month: string) =>
    requestJson<AvailabilityPayload>(`/api/availability?month=${encodeURIComponent(month)}`),
  createBooking: (payload: {
    customer_name: string;
    whatsapp_number: string;
    service_name: string;
    booking_date: string;
    booking_time: string;
    message?: string;
  }) =>
    requestJson<{ id: number; status: 'Pending'; created_at: string }>('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  createSpellBooking: (formData: FormData) =>
    requestJson<{
      id: number;
      booking_ref: string;
      status: 'Awaiting Confirmation';
      created_at: string;
    }>('/api/spell-bookings', {
      method: 'POST',
      body: formData,
    }),
  createTarotBooking: (formData: FormData) =>
    requestJson<{
      id: number;
      booking_ref: string;
      status: 'Awaiting Confirmation';
      created_at: string;
    }>('/api/tarot-bookings', {
      method: 'POST',
      body: formData,
    }),

  // Admin auth
  getAuthStatus: (token?: string | null) =>
    requestJson<{ mode: 'env' | 'claimed' | 'unclaimed'; authenticated: boolean }>(
      '/api/admin/auth-status',
      token ? { headers: authHeaders(token) } : {}
    ),
  claimAdmin: (password: string) =>
    requestJson<{ token: string; mode: string }>('/api/admin/claim', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }),
  loginAdmin: (password: string) =>
    requestJson<{ token: string; mode: string }>('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }),

  // Admin private file blob loader (authenticated)
  fetchPrivateFileBlob: async (token: string, filename: string): Promise<string> => {
    const res = await fetch(`/api/admin/private-file/${encodeURIComponent(filename)}`, {
      headers: authHeaders(token),
    });
    if (!res.ok) {
      throw new Error('Unable to load private upload');
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  // Admin bookings (consultations)
  getAdminBookings: (token: string) =>
    requestJson<{ bookings: BookingItem[] }>('/api/admin/bookings', {
      headers: authHeaders(token),
    }),
  updateBookingStatus: (
    token: string,
    id: number,
    status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'
  ) =>
    requestJson<{ booking: BookingItem }>(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    }),
  deleteBooking: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/bookings/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin spell bookings
  getAdminSpellBookings: (token: string) =>
    requestJson<{ bookings: SpellBookingItem[] }>('/api/admin/spell-bookings', {
      headers: authHeaders(token),
    }),
  updateSpellBooking: (
    token: string,
    id: number,
    payload: {
      status?: SpellBookingStatus;
      payment_verified?: boolean;
      admin_notes?: string;
      total_amount?: string;
    }
  ) =>
    requestJson<{ booking: SpellBookingItem }>(`/api/admin/spell-bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  deleteSpellBooking: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/spell-bookings/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin tarot bookings
  getAdminTarotBookings: (token: string) =>
    requestJson<{ bookings: TarotBookingItem[] }>('/api/admin/tarot-bookings', {
      headers: authHeaders(token),
    }),
  updateTarotBooking: (
    token: string,
    id: number,
    payload: {
      status?: TarotBookingStatus;
      payment_verified?: boolean;
      admin_notes?: string;
      total_amount?: string;
    }
  ) =>
    requestJson<{ booking: TarotBookingItem }>(`/api/admin/tarot-bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  deleteTarotBooking: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/tarot-bookings/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin availability
  getAdminAvailability: (token: string) =>
    requestJson<{
      defaultSlots: string[];
      overrides: Array<{ date: string; isBlocked: boolean; customSlots: string[] | null }>;
    }>('/api/admin/availability', {
      headers: authHeaders(token),
    }),
  updateDefaultSlots: (token: string, slots: string[]) =>
    requestJson<{ defaultSlots: string[] }>('/api/admin/availability/defaults', {
      method: 'PUT',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ slots }),
    }),
  updateDateOverride: (
    token: string,
    payload: { date: string; isBlocked?: boolean; customSlots?: string[] | null; clear?: boolean }
  ) =>
    requestJson<{ ok: boolean }>('/api/admin/availability/override', {
      method: 'PUT',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  // Admin reviews
  getAdminReviews: (token: string) =>
    requestJson<{ reviews: AdminReview[] }>('/api/admin/reviews', {
      headers: authHeaders(token),
    }),
  updateReviewStatus: (token: string, id: number, status: 'published' | 'pending' | 'hidden') =>
    requestJson<{ review: AdminReview }>(`/api/admin/reviews/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    }),
  deleteReview: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/reviews/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin inquiries
  getAdminInquiries: (token: string) =>
    requestJson<{ inquiries: InquiryItem[] }>('/api/admin/inquiries', {
      headers: authHeaders(token),
    }),
  updateInquiryStatus: (token: string, id: number, status: 'unread' | 'read' | 'resolved') =>
    requestJson<{ inquiry: InquiryItem }>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    }),
  deleteInquiry: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin gallery & practitioner media
  uploadGalleryItem: (token: string, formData: FormData) =>
    requestJson<{ item: GalleryItem }>('/api/admin/gallery', {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    }),
  updateGalleryItem: (
    token: string,
    id: number,
    payload: { title?: string; caption?: string; category?: string; featured?: boolean }
  ) =>
    requestJson<{ item: GalleryItem }>(`/api/admin/gallery/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  deleteGalleryItem: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
  uploadPractitionerPhoto: (token: string, formData: FormData) =>
    requestJson<{ practitionerPortrait: PractitionerPortrait }>('/api/admin/practitioner-photo', {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    }),
  deletePractitionerPhoto: (token: string) =>
    requestJson<{ ok: boolean }>('/api/admin/practitioner-photo', {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin catalogue (categories, services, packages)
  getAdminCatalogue: (token: string) =>
    requestJson<{
      categories: ServiceCategoryItem[];
      services: ServiceItem[];
      packages: BookingPackageItem[];
    }>('/api/admin/catalogue', {
      headers: authHeaders(token),
    }),
  createCategory: (
    token: string,
    payload: {
      name: string;
      short_description: string;
      banner_note?: string;
      visual_theme?: string;
      booking_type?: 'spell' | 'tarot';
    }
  ) =>
    requestJson<{ category: ServiceCategoryItem }>('/api/admin/categories', {
      method: 'POST',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  updateCategory: (
    token: string,
    id: number,
    payload: {
      name?: string;
      short_description?: string;
      banner_note?: string;
      booking_type?: 'spell' | 'tarot';
      is_active?: boolean;
      sort_order?: number;
    }
  ) =>
    requestJson<{ category: ServiceCategoryItem }>(`/api/admin/categories/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  reorderCategories: (token: string, orderedIds: number[]) =>
    requestJson<{ categories: ServiceCategoryItem[] }>('/api/admin/categories/reorder', {
      method: 'PUT',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ orderedIds }),
    }),
  deleteCategory: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
  createService: (
    token: string,
    payload: {
      category_id: number;
      subcategory: string;
      name: string;
      short_description: string;
      full_description?: string;
      intention_focus?: string;
      consultation_format?: string;
      intent_group?: 'love' | 'money' | 'health' | 'general';
      filter_tag?: string;
      available_durations?: string[];
    }
  ) =>
    requestJson<{ service: ServiceItem }>('/api/admin/services', {
      method: 'POST',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  updateService: (
    token: string,
    id: number,
    payload: {
      name?: string;
      subcategory?: string;
      short_description?: string;
      full_description?: string;
      intention_focus?: string;
      consultation_format?: string;
      intent_group?: 'love' | 'money' | 'health' | 'general';
      filter_tag?: string;
      available_durations?: string[];
      featured?: boolean;
      is_active?: boolean;
    }
  ) =>
    requestJson<{ service: ServiceItem }>(`/api/admin/services/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  deleteService: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
  uploadServicePhoto: (token: string, id: number, formData: FormData) =>
    requestJson<{ service: ServiceItem }>(`/api/admin/services/${id}/photo`, {
      method: 'POST',
      headers: authHeaders(token),
      body: formData,
    }),
  deleteServicePhoto: (token: string, id: number) =>
    requestJson<{ service: ServiceItem }>(`/api/admin/services/${id}/photo`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),

  // Admin packages
  createPackage: (
    token: string,
    payload: {
      booking_type: 'spell' | 'tarot';
      category_slug?: string | null;
      name: string;
      description?: string;
      price_inr?: number | null;
      duration_label?: string;
    }
  ) =>
    requestJson<{ package: BookingPackageItem }>('/api/admin/packages', {
      method: 'POST',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  updatePackage: (
    token: string,
    id: number,
    payload: {
      booking_type?: 'spell' | 'tarot';
      category_slug?: string | null;
      name?: string;
      description?: string;
      price_inr?: number | null;
      duration_label?: string;
      is_active?: boolean;
    }
  ) =>
    requestJson<{ package: BookingPackageItem }>(`/api/admin/packages/${id}`, {
      method: 'PATCH',
      headers: authHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),
  deletePackage: (token: string, id: number) =>
    requestJson<{ ok: boolean }>(`/api/admin/packages/${id}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    }),
};
