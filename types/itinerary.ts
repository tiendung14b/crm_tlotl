// types/itinerary.ts

export type CityType = 'Hanoi' | 'Ninh Binh' | 'Quang Ninh' | 'Hai Phong';
export type PaceType = 'relaxed' | 'moderate' | 'packed';
export type BudgetType = 'auto' | 'budget' | 'moderate' | 'luxury';
export type PeriodType = 'morning' | 'lunch' | 'afternoon' | 'dinner' | 'evening';
export type ItemType = 'attraction' | 'restaurant' | 'transit';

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
  // Pricing & Spatial fields
  estimated_cost_vnd?: number;
  price_range?: string;
  price_tier?: string;
  recommended_duration_minutes?: number;
  visit_duration_label?: string;
  distance_from_prev_km?: number;
  distance_from_center_km?: number;
  is_far_attraction?: boolean;
  no_nearby_restaurant?: boolean;
  bring_own_food?: boolean;
  nearest_restaurant_km?: number;
  food_warning?: string | null;
  is_in_schedule?: boolean;
  // Effectiveness & Route Fit fields for Sale editing
  distance_to_next_km?: number;
  delta_distance_km?: number;
  delta_cost_vnd?: number;
  effectiveness_score?: number;
  proximity_efficiency?: number;
  theme_relevance_score?: number;
  budget_time_fit_score?: number;
  effectiveness_badge?: string;
  effectiveness_reason?: string;
  is_best_replacement?: boolean;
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
  transit_mode?: 'outbound' | 'inter_route' | 'return' | string;
  category_badge: string; // e.g. "Bữa Sáng & Cà Phê", "Tham Quan Di Sản"...
  title: string;
  activity_suggestion: string;
  estimated_duration_minutes: number;
  visit_duration_label?: string;
  estimated_cost_vnd?: number;
  price_range?: string;
  distance_from_prev_km?: number;
  travel_time_minutes?: number;
  is_far_attraction?: boolean;
  bring_own_food?: boolean;
  no_nearby_restaurant?: boolean;
  nearest_restaurant_km?: number;
  food_warning?: string | null;
  details: LocationDetail;
  alternatives?: LocationDetail[];
}

export interface DaySchedule {
  day_number: number;
  day_title: string;
  total_distance_km?: number;
  total_visit_minutes?: number;
  total_transit_minutes?: number;
  estimated_day_cost_vnd?: number;
  requires_bring_own_food?: boolean;
  schedule_items: ScheduleItem[];
}

export interface BudgetSummary {
  budget_tier: string;
  budget_label: string;
  total_estimated_cost_vnd: number;
  daily_average_cost_vnd: number;
  attractions_cost_vnd: number;
  dining_cost_vnd: number;
  target_max_daily_vnd: number;
  within_budget: boolean;
  requires_bring_own_food: boolean;
}

export interface ComparisonMetrics {
  overall_effectiveness_score: number;
  avg_match_score: number;
  route_efficiency_score: number;
  total_distance_km: number;
  total_visit_minutes: number;
  total_transit_minutes: number;
  total_estimated_cost_vnd: number;
  highlight_locations: string[];
}

export interface ItineraryOption {
  option_id: string;
  option_index: number;
  strategy_mode: string;
  strategy_badge: string;
  strategy_description: string;
  itinerary_id: string;
  title: string;
  city: CityType | string;
  duration_days: number;
  pace: PaceType;
  budget?: string;
  budget_summary?: BudgetSummary;
  comparison_metrics?: ComparisonMetrics;
  requires_bring_own_food?: boolean;
  total_attractions: number;
  total_restaurants: number;
  total_schedule_items: number;
  days: DaySchedule[];
  practical_tips: string[];
}

export interface ItineraryPlanResponse {
  option_id?: string;
  strategy_badge?: string;
  strategy_description?: string;
  itinerary_id: string;
  title: string;
  city: CityType | string;
  duration_days: number;
  pace: PaceType;
  budget?: string;
  budget_summary?: BudgetSummary;
  comparison_metrics?: ComparisonMetrics;
  requires_bring_own_food?: boolean;
  description_received: string;
  total_attractions: number;
  total_restaurants: number;
  total_schedule_items: number;
  execution_time_ms: number;
  days: DaySchedule[];
  itinerary_options?: ItineraryOption[];
  recommended_attractions_pool?: LocationDetail[];
  recommended_restaurants_pool?: LocationDetail[];
  practical_tips: string[];
}

export interface InspirationPrompt {
  id: string;
  title: string;
  description: string;
  recommended_city: CityType;
  recommended_duration_days: number;
  recommended_pace: PaceType;
  recommended_budget?: BudgetType;
  theme: string;
  theme_name: string;
  suggested_tags: Record<string, string[]>;
  target_audience: string[];
  how_to_use?: string;
}
