// Types pour l'API backend
export interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  display_order: number;
}

export interface BackendService {
  id: number;
  category_id: number;
  category: ServiceCategory;
  name: string;
  description?: string;
  detailed_description?: string;
  benefits?: string;
  target_audience?: string;
  duration_minutes: number;
  requires_practitioners: number;
  buffer_before_minutes: number;
  buffer_after_minutes: number;
  is_active: boolean;
  price?: number; // Prix en centimes
  service_type?: string; // individual, duo, group
  sessions_count: number;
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

export interface AvailableSlot {
  start_time: string;
  end_time: string;
  // Note: practitioners field removed in simplified booking system
}

export interface ApiError {
  detail: string;
}
