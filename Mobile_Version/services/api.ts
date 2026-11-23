import { API_BASE } from '../constants/config';

async function request(url: string, options?: RequestInit) {
  try {
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), 10000);
    });
    const response = await Promise.race([fetch(url, options), timeout]);

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const raw = await response.text();

    // Surface the API's own message (e.g. "Not enough copies are available")
    // instead of a bare status code, so screens can show something useful.
    if (!response.ok) {
      let message = `HTTP_${response.status}`;

      if (isJson && raw) {
        try {
          const body = JSON.parse(raw);
          if (body && typeof body.message === 'string' && body.message) {
            message = body.message;
          }
        } catch {
          // Keep the status code when the error body is not parseable.
        }
      }

      console.error(`HTTP Error ${response.status} for ${url}`);
      throw new Error(message);
    }

    // Content-Type guard to prevent crashes on HTML error pages
    if (!isJson) {
      throw new Error('NON_JSON_RESPONSE');
    }

    // Wrap JSON parsing in try/catch
    try {
      return JSON.parse(raw);
    } catch (parseError) {
      throw new Error('JSON_PARSE_ERROR');
    }
  } catch (error) {
    console.error('API Request Error:', {
      url,
      error: error instanceof Error ? error.message : String(error),
      timestamp: new Date().toISOString(),
    });
    throw error;
  }
}

export const api = {
  // ==================== AUTH ====================
  login: async (email: string, password: string) => {
    return request(`${API_BASE}?table=auth&action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  },

  register: async (data: {
    student_faculty_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    password: string;
    role: string;
  }) => {
    return request(`${API_BASE}?table=auth&action=register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  // ==================== RESOURCES ====================
  getResources: async (type = 'all', search = '') => {
    let url = `${API_BASE}?table=resources&action=list`;
    if (type !== 'all') url += `&type=${type}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    const json = await request(url);
    // Transform API response to match expected format
    return {
      success: json.success,
      message: json.message,
      resources: json.data || [],
      error: json.message
    };
  },

  getResource: async (id: number) => {
    const json = await request(`${API_BASE}?table=resources&action=get&id=${id}`);
    return {
      success: json.success,
      message: json.message,
      resource: json.data,
      error: json.message
    };
  },

  createResource: async (data: {
    category_id: number;
    title: string;
    author?: string | null;
    isbn?: string | null;
    resource_type: string;
    description?: string | null;
    quantity: number;
    available_quantity: number;
    location?: string | null;
    status: string;
  }) => {
    const json = await request(`${API_BASE}?table=resources&action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return {
      success: json.success,
      message: json.message,
      data: json.data,
      error: json.message
    };
  },

  // ==================== BOOKINGS ====================
  getBookings: async (userId: number) => {
    const json = await request(`${API_BASE}?table=bookings&action=list&user_id=${userId}`);
    // Transform API response to match expected format
    return {
      success: json.success,
      message: json.message,
      bookings: json.data || [],
      error: json.message
    };
  },

  createBooking: async (data: {
    user_id: number;
    booking_type: string;
    resource_id?: number;
    start_time: string;
    end_time: string;
    purpose: string;
    notes: string;
  }) => {
    return request(`${API_BASE}?table=bookings&action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  cancelBooking: async (bookingId: number, userId: number, bookingType: string, startTime: string, endTime: string) => {
    return request(`${API_BASE}?table=bookings&action=update&id=${bookingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: userId,
        booking_type: bookingType,
        start_time: startTime,
        end_time: endTime,
        status: 'CANCELLED' 
      }),
    });
  },

  // ==================== USERS ====================
  getUsers: async () => {
    return request(`${API_BASE}?table=users&action=list`);
  },

  // ==================== ADMIN METHODS ====================
  getAllBookings: async () => {
    const json = await request(`${API_BASE}?table=bookings&action=list`);
    return { success: json.success, bookings: json.data || [], error: json.message };
  },

  getStudyRooms: async () => {
    const json = await request(`${API_BASE}?table=study_rooms&action=list`);
    return { success: json.success, data: json.data || [], error: json.message };
  },

  getCategories: async () => {
    const json = await request(`${API_BASE}?table=resource_categories&action=list`);
    return { success: json.success, data: json.data || [], error: json.message };
  },

  getNotifications: async (userId: number) => {
    const json = await request(`${API_BASE}?table=notifications&action=list&user_id=${userId}`);
    return { success: json.success, data: json.data || [], error: json.message };
  },

  markNotificationRead: async (notificationId: number, userId: number) => {
    const json = await request(`${API_BASE}?table=notifications&action=mark_read&id=${notificationId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  markAllNotificationsRead: async (userId: number) => {
    const json = await request(`${API_BASE}?table=notifications&action=mark_all_read`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId }),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  sendNotification: async (data: {
    sender_id: number;
    title: string;
    message: string;
    role?: string | null;
  }) => {
    const json = await request(`${API_BASE}?table=notifications&action=broadcast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, data: json.data, error: json.message };
  },

  updateResource: async (id: number, data: any) => {
    const json = await request(`${API_BASE}?table=resources&action=update&id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  deleteResource: async (id: number) => {
    const json = await request(`${API_BASE}?table=resources&action=delete&id=${id}`, {
      method: 'DELETE',
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  updateUser: async (id: number, data: any) => {
    const json = await request(`${API_BASE}?table=users&action=update&id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  updateBooking: async (id: number, data: any) => {
    const json = await request(`${API_BASE}?table=bookings&action=update&id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  // ==================== ADMIN: STUDY ROOMS ====================
  createStudyRoom: async (data: {
    room_name: string;
    location?: string | null;
    capacity: number;
    description?: string | null;
    status: string;
  }) => {
    const json = await request(`${API_BASE}?table=study_rooms&action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, data: json.data, error: json.message };
  },

  updateStudyRoom: async (id: number, data: {
    room_name: string;
    location?: string | null;
    capacity: number;
    description?: string | null;
    status: string;
  }) => {
    const json = await request(`${API_BASE}?table=study_rooms&action=update&id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  deleteStudyRoom: async (id: number) => {
    const json = await request(`${API_BASE}?table=study_rooms&action=delete&id=${id}`, {
      method: 'DELETE',
    });
    return { success: json.success, message: json.message, error: json.message };
  },

  // ==================== ADMIN: USER STATUS ====================
  // The generic users update requires password_hash, which the API strips from
  // list responses, so status changes go through a dedicated action.
  setUserStatus: async (id: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED') => {
    try {
      const json = await request(`${API_BASE}?table=users&action=set_status&id=${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Failed to update the account.',
      };
    }
  },

  // ==================== ADMIN: DASHBOARD STATS ====================
  // There is no `admin` table, so the stats are derived from the real endpoints.
  getAdminStats: async () => {
    try {
      const [resourcesJson, usersJson, bookingsJson] = await Promise.all([
        request(`${API_BASE}?table=resources&action=list`),
        request(`${API_BASE}?table=users&action=list`),
        request(`${API_BASE}?table=bookings&action=list`),
      ]);

      const resources = resourcesJson.data || [];
      const users = usersJson.data || [];
      const bookings = bookingsJson.data || [];

      return {
        success: true,
        available: true,
        error: undefined as string | undefined,
        data: {
          totalResources: resources.length,
          availableResources: resources.filter(
            (item: any) => item.status === 'AVAILABLE'
          ).length,
          totalUsers: users.length,
          totalBookings: bookings.length,
          pendingBookings: bookings.filter(
            (item: any) => item.status === 'PENDING'
          ).length,
        },
      };
    } catch (error) {
      return {
        success: false,
        available: false,
        data: null,
        error: 'Stats unavailable.',
      };
    }
  },

  // ==================== ADMIN: BOOK REQUESTS ====================
  getBookRequests: async () => {
    try {
      const json = await request(`${API_BASE}?table=book_requests&action=list`);
      return { success: json.success, available: true, data: json.data || [], error: json.message };
    } catch (error) {
      return {
        success: false,
        available: false,
        data: [] as any[],
        error: error instanceof Error ? error.message : 'Could not load book requests.',
      };
    }
  },

  approveBookRequest: async (id: number, data: { admin_notes?: string } = {}) => {
    try {
      const json = await request(`${API_BASE}?table=book_requests&action=update&id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'APPROVED', admin_notes: data.admin_notes ?? null }),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Could not approve the request.',
      };
    }
  },

  rejectBookRequest: async (id: number, admin_notes?: string) => {
    try {
      const json = await request(`${API_BASE}?table=book_requests&action=update&id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJECTED', admin_notes: admin_notes ?? null }),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Could not reject the request.',
      };
    }
  },

  // ==================== ADMIN: MESSAGES ====================
  getMessages: async (userId: number) => {
    try {
      const json = await request(`${API_BASE}?table=messages&action=list&user_id=${userId}`);
      return { success: json.success, available: true, data: json.data || [], error: json.message };
    } catch (error) {
      return {
        success: false,
        available: false,
        data: [] as any[],
        error: error instanceof Error ? error.message : 'Could not load messages.',
      };
    }
  },

  sendMessage: async (data: {
    sender_id: number;
    recipient_id: number;
    subject: string;
    body: string;
  }) => {
    try {
      const json = await request(`${API_BASE}?table=messages&action=create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Could not send the message.',
      };
    }
  },

  // ==================== ADMIN: RETURN REQUESTS ====================
  getReturnRequests: async () => {
    try {
      const json = await request(`${API_BASE}?table=return_requests&action=list`);
      return { success: json.success, available: true, data: json.data || [], error: json.message };
    } catch (error) {
      return {
        success: false,
        available: false,
        data: [] as any[],
        error: error instanceof Error ? error.message : 'Could not load return requests.',
      };
    }
  },

  processReturnRequest: async (id: number, data: { admin_notes?: string } = {}) => {
    try {
      const json = await request(`${API_BASE}?table=return_requests&action=update&id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED', admin_notes: data.admin_notes ?? null }),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Could not complete the return.',
      };
    }
  },

  // ==================== ADMIN: ISSUED BOOKS ====================
  issueBook: async (data: {
    user_id: number;
    resource_id: number;
    issue_date: string;
    due_date: string;
    quantity?: number;
    issued_by?: number;
    notes?: string;
  }) => {
    try {
      const json = await request(`${API_BASE}?table=issued_books&action=create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return { success: json.success, message: json.message, error: json.message };
    } catch (error) {
      return {
        success: false,
        message: '',
        error: error instanceof Error ? error.message : 'Could not issue the resource.',
      };
    }
  },

  getIssuedBooks: async () => {
    try {
      const json = await request(`${API_BASE}?table=issued_books&action=list`);
      return { success: json.success, available: true, data: json.data || [], error: json.message };
    } catch (error) {
      return {
        success: false,
        available: false,
        data: [] as any[],
        error: error instanceof Error ? error.message : 'Could not load issued books.',
      };
    }
  },
};
