// Types pour l'API backend
export interface BackendService {
  id: number;
  name: string;
  description: string | null;
  duration_minutes: number;
  requires_practitioners: number;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  is_active: boolean;
}

export interface AvailableSlot {
  start_time: string; // ISO string
  end_time: string;   // ISO string
}

export interface PractitionerInfo {
  id: number;
  name: string;
}

export interface BookingRequest {
  service_id: number;
  start_time: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  notes?: string;
}

export interface BookingResponse {
  id: number;
  service_id: number;
  start_time: string;
  end_time: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  notes?: string;
  created_at: string;
  practitioners: PractitionerInfo[];
}

export interface ApiError {
  detail: string;
}
