// types/itinerary.ts

export type CityType = 'Hanoi' | 'Ninh Binh' | 'Quang Ninh' | 'Hai Phong';
export type PaceType = 'relaxed' | 'moderate' | 'packed';
export type PeriodType = 'morning' | 'lunch' | 'afternoon' | 'dinner' | 'evening';
export type ItemType = 'attraction' | 'restaurant';

export interface LocationDetail {
  location_id: string;
  location_name: string;
  city: CityType | string;
  district?: string;
  address?: string;
  similarity_score?: number;
  match_percentage?: number;
  cluster_id?: number;
  rating?: number;
  review_count?: number;
  top_activities?: string[];
  top_moods?: string[];
  top_spaces?: string[];
  top_signature_dishes?: string[];
  top_flavor_profile?: string[];
  top_dining_category?: string[];
  top_meal_occasions?: string[];
  highlights?: string[];
  practical_tips?: string[];
  url?: string;
  // DB Enriched fields
  image_url?: string;
  gallery?: string[];
  ticket_price?: string;
  open_hours?: string;
  close_hours?: string;
  contact_phone?: string;
  latitude?: number;
  longitude?: number;
}

export interface ScheduleItem {
  order: number;
  time_slot: string; // e.g. "08:00 - 09:15"
  period: PeriodType;
  period_name: string; // e.g. "Buổi Sáng", "Buổi Trưa", ...
  item_type: ItemType;
  category_badge: string; // e.g. "Bữa Sáng & Cà Phê", "Tham Quan Di Sản"...
  title: string;
  activity_suggestion: string;
  estimated_duration_minutes: number;
  details: LocationDetail;
}

export interface DaySchedule {
  day_number: number;
  day_title: string;
  schedule_items: ScheduleItem[];
}

export interface ItineraryPlanResponse {
  itinerary_id: string;
  title: string;
  city: CityType | string;
  duration_days: number;
  pace: PaceType;
  description_received: string;
  total_attractions: number;
  total_restaurants: number;
  total_schedule_items: number;
  execution_time_ms: number;
  days: DaySchedule[];
  practical_tips: string[];
}

export interface InspirationPrompt {
  id: string;
  title: string;
  description: string;
  recommended_city: CityType;
  recommended_duration_days: number;
  recommended_pace: PaceType;
  theme: string;
  theme_name: string;
  suggested_tags: Record<string, string[]>;
  target_audience: string[];
  how_to_use?: string;
}
