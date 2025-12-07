// User types
export interface User {
  id: string;
  email: string;
  name: string;
  home_country?: string;
  passport_country?: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserRegistration {
  email: string;
  password: string;
  name: string;
  home_country?: string;
  passport_country?: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

// Trip types
export type BudgetLevel = 'budget' | 'moderate' | 'luxury';
export type TravelerType = 'solo' | 'couple' | 'family' | 'friends';
export type TravelStyle = 'relaxed' | 'fast-paced' | 'balanced';

// Detailed traveler information
export interface TravelerDetails {
  adults: number;
  children?: number;
  child_ages?: number[]; // Ages of children for accurate pricing
  infants?: number; // Children under 2
}

export interface TripFormData {
  destination: string;
  origin: string;
  passport_country: string;
  start_date: string;
  duration: number;
  budget_level: BudgetLevel;
  travelers: TravelerType;
  traveler_details?: TravelerDetails; // Detailed breakdown
  travel_style: TravelStyle;
  interests: string[];
  transport_types: string[];
  accessibility?: string;
}

export interface Trip {
  id: string;
  user_id: string;
  trip_name: string;
  destination: string;
  origin: string;
  start_date: string;
  duration: number;
  budget_level: BudgetLevel;
  travelers: TravelerType;
  traveler_details?: TravelerDetails; // Detailed breakdown
  travel_style: TravelStyle;
  interests: string[];
  transport_types: string[];
  accessibility?: string;
  passport_country: string;
  currency_symbol?: string;
  itinerary_data: ItineraryData;
  created_at: Date;
  updated_at: Date;
  is_public: boolean;
  share_token?: string;
}

// AI-generated itinerary types
export interface Activity {
  time: string;
  title: string;
  description: string;
  type: 'activity' | 'food' | 'transport' | 'accommodation' | 'other';
  location?: string;
  cost?: string;
  duration?: string;
  tips?: string;
}

export interface DailyItinerary {
  day: number;
  date: string;
  activities: Activity[];
}

export interface VisaInfo {
  required: boolean;
  details: string;
  cost?: string;
  processing_time?: string;
}

export interface BudgetBreakdown {
  accommodation: string;
  food: string;
  activities: string;
  transport: string;
  total?: string;
}

export interface ItineraryData {
  trip_summary: {
    destination: string;
    duration: string;
    total_estimate: string;
    best_time?: string;
    currency?: string;
  };
  visa_info: VisaInfo;
  daily_itinerary: DailyItinerary[];
  packing_list: string[];
  local_tips: string[];
  budget_breakdown: BudgetBreakdown;
  emergency_contacts?: {
    police?: string;
    ambulance?: string;
    embassy?: string;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Auth types
export interface AuthToken {
  userId: string;
  email: string;
}

// Countries list
export const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'Japan',
  'China',
  'India',
  'Brazil',
  'Mexico',
  'South Korea',
  'Netherlands',
  'Switzerland',
  'Sweden',
  'Norway',
  'Denmark',
  'Finland',
  'Belgium',
  'Austria',
  'Ireland',
  'New Zealand',
  'Singapore',
  'Thailand',
  'Vietnam',
  'Indonesia',
  'Malaysia',
  'Philippines',
  'UAE',
  'Saudi Arabia',
  'Egypt',
  'South Africa',
  'Nigeria',
  'Argentina',
  'Chile',
  'Colombia',
  'Peru',
  'Portugal',
  'Greece',
  'Turkey',
  'Poland',
  'Czech Republic',
  'Hungary',
  'Russia',
];

// Interests options
export const INTERESTS = [
  'Culture',
  'Food & Dining',
  'Adventure',
  'Nature & Wildlife',
  'Shopping',
  'Nightlife',
  'History',
  'Art & Museums',
  'Photography',
  'Beach & Water Sports',
  'Hiking & Trekking',
  'Architecture',
  'Local Markets',
  'Wine & Spirits',
  'Wellness & Spa',
  'Sports',
  'Music & Entertainment',
  'Religious Sites',
];

// Transport types
export const TRANSPORT_TYPES = [
  'Flight',
  'Train',
  'Bus',
  'Car Rental',
  'Boat/Ferry',
  'Walking',
  'Bicycle',
  'Taxi/Rideshare',
  'Metro/Subway',
  'Motorcycle',
];
