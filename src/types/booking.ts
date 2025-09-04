export interface BookingLimits {
  max_booking_days: number;
  max_booking_date: string;
  current_date: string;
}

export interface DailyLimits {
  date: string;
  spa_baby_count: number;
  spa_baby_limit: number;
  massage_count: number;
  massage_limit: number;
  massage_by_practitioner: Record<string, number>;
  massage_limit_per_practitioner: number;
}

export interface RoomConstraint {
  room_id: number;
  room_name: string;
  service_types: string[];
  is_exclusive: boolean;
  max_concurrent_services: number;
}

export interface StartupConfig {
  is_active: boolean;
  buffer_hours: number;
  description: string;
}
