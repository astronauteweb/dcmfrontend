import { API_BASE_URL } from '../api';
import { authService } from './authService';

export interface BookingResponse {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  notes?: string;
  created_at: string;
  practitioners: Array<{
    id: number;
    name: string;
  }>;
  room?: {
    id: number;
    name: string;
    type?: string;
  };
}

export interface DashboardStats {
  today_bookings: number;
  week_bookings: number;
  month_bookings: number;
  canceled_bookings: number;
  valid_vouchers: number;
  used_vouchers_month: number;
  expired_vouchers_month: number;
  upcoming_bookings: Array<{
    id: number;
    customer_name: string;
    service_name: string;
    start_time: string;
    date: string;
    time: string;
  }>;
  practitioner_name: string;
}

export interface SystemStatus {
  apiLive: boolean;
  slotsAvailableToday: boolean;
  publicSiteLive: boolean;
}

class BackofficeService {
    async getBookings(practitionerIds?: number[], startDate?: string, endDate?: string, includeAll?: boolean): Promise<BookingResponse[]> {
    const headers = await authService.getAuthHeaders();
    
        const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    if (practitionerIds && practitionerIds.length > 0) {
      practitionerIds.forEach(id => params.append('practitioner_ids', id.toString()));
    }
    if (includeAll) {
      params.append('include_all', 'true');
    }
    
    const url = `${API_BASE_URL}/api/backoffice/bookings${params.toString() ? `?${params.toString()}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch bookings');
    }

    return response.json();
  }

  async getBookingDetail(bookingId: number): Promise<BookingResponse> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch booking details');
    }

    return response.json();
  }

  async updateBookingNotes(bookingId: number, notes: string): Promise<void> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}/notes`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ notes }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to update booking notes');
    }
  }

  async cancelBooking(bookingId: number, reason?: string): Promise<void> {
    const headers = await authService.getAuthHeaders();
    
    const body: any = {};
    if (reason) body.reason = reason;
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings/${bookingId}`, {
      method: 'DELETE',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to cancel booking');
    }
  }

  async createAdminBooking(payload: {
    service_id: number;
    start_time: string;
    customer_name: string;
    customer_email: string;
    customer_phone?: string;
    notes?: string;
    admin_notes?: string;
  }): Promise<BookingResponse> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/bookings`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create admin booking');
    }

    return response.json();
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const headers = await authService.getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/api/backoffice/dashboard/stats`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch dashboard stats');
    }

    return response.json();
  }

  async getPractitioners(): Promise<Array<{ id: number; name: string }>> {
    const headers = await authService.getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/api/backoffice/practitioners`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch practitioners');
    }

    return response.json();
  }

  async createDailyAvailability(payload: any): Promise<any> {
    // Crée des disponibilités ponctuelles pour une journée
    // Format: {practitioner_id, date, time_slots}
    
    const headers = await authService.getAuthHeaders();
    
    // Le payload peut être soit le nouveau format direct, soit l'ancien format à convertir
    let dailyPayload;
    
    if (payload.date) {
      // Nouveau format direct
      dailyPayload = {
        practitioner_id: payload.practitioner_id,
        date: payload.date,
        time_slots: payload.time_slots.map((slot: any) => ({
          start: slot.start_time || slot.start,
          end: slot.end_time || slot.end
        }))
      };
    } else {
      // Ancien format (pour compatibilité)
      const targetDate = payload.start_date || new Date().toISOString().split('T')[0];
      dailyPayload = {
        practitioner_id: payload.practitioner_id,
        date: targetDate,
        time_slots: payload.time_slots.map((slot: any) => ({
          start: slot.start_time,
          end: slot.end_time
        }))
      };
    }

    const response = await fetch(`${API_BASE_URL}/api/availability/daily`, {
      method: 'POST',
      headers,
      body: JSON.stringify(dailyPayload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create daily availability');
    }

    const result = await response.json();
    
    // Adapter la réponse pour maintenir la compatibilité
    return {
      created_count: result.length,
      availabilities: result,
      message: `Créé ${result.length} créneaux de disponibilité pour le ${dailyPayload.date}`
    };
  }

  // Méthode de compatibilité (deprecated)
  async createWeeklyAvailability(payload: any): Promise<any> {
    console.warn('createWeeklyAvailability is deprecated, use createDailyAvailability instead');
    return this.createDailyAvailability(payload);
  }

  async getAvailabilities(practitionerId?: number, startDate?: string, endDate?: string): Promise<any[]> {
    const headers = await authService.getAuthHeaders();
    const params = new URLSearchParams();
    if (practitionerId) params.append('practitioner_id', practitionerId.toString());
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const response = await fetch(`${API_BASE_URL}/api/backoffice/availabilities?${params.toString()}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to fetch availabilities');
    }

    return response.json();
  }

  async deleteAvailability(availabilityId: number): Promise<void> {
    const headers = await authService.getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/api/backoffice/availabilities/${availabilityId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok && response.status !== 204) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to delete availability');
    }
  }

  async getSystemStatus(): Promise<SystemStatus> {
    const result: SystemStatus = { apiLive: false, slotsAvailableToday: false, publicSiteLive: false };

    // Helper timeout for fetch using Promise.race
    const withTimeout = async <T>(promise: Promise<T>, ms = 6000): Promise<T> => {
      return Promise.race([
        promise,
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
      ]) as Promise<T>;
    };

    // 1) Check API live
    try {
      const tryDocs = fetch(`${API_BASE_URL}/api/docs`, { method: 'GET' });
      const tryServices = fetch(`${API_BASE_URL}/api/services`, { method: 'GET' });
      let resp = await withTimeout(tryDocs);
      if (!resp.ok) {
        resp = await withTimeout(tryServices);
      }
      result.apiLive = resp.ok;
    } catch (_) {
      result.apiLive = false;
    }

    // 2) Check if at least one slot available today for any service
    try {
      // get services
      const servicesResp = await fetch(`${API_BASE_URL}/api/services`, { method: 'GET' });
      if (servicesResp.ok) {
        const services: Array<{ id: number } & Record<string, unknown>> = await servicesResp.json();
        // pick first service id if present
        if (services.length > 0 && services[0].id) {
          const serviceId = services[0].id;
          const today = new Date();
          const yyyy = today.getFullYear();
          const mm = String(today.getMonth() + 1).padStart(2, '0');
          const dd = String(today.getDate()).padStart(2, '0');
          const dateStr = `${yyyy}-${mm}-${dd}`;
          const slotsResp = await fetch(`${API_BASE_URL}/api/slots?service_id=${serviceId}&date=${dateStr}`);
          if (slotsResp.ok) {
            const slots: unknown[] = await slotsResp.json();
            result.slotsAvailableToday = Array.isArray(slots) && slots.length > 0;
          }
        }
      }
    } catch (_) {
      // ignore, keep default false
    }

    // 3) Check public site availability (best-effort, no-cors)
    try {
      const publicUrl = (import.meta as any)?.env?.VITE_PUBLIC_SITE_URL || 'https://douxcemoman.fr/';
      await withTimeout(fetch(publicUrl, { mode: 'no-cors' }), 4000);
      // If fetch resolves (even opaque), consider site reachable
      result.publicSiteLive = true;
    } catch (_) {
      result.publicSiteLive = false;
    }

    return result;
  }
}

export const backofficeService = new BackofficeService();
