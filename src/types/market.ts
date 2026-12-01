export type ScreenTab = 'home' | 'chat' | 'create' | 'profile';

export type ActiveView =
  | 'onboarding'
  | 'home'
  | 'detail'
  | 'create'
  | 'chat'
  | 'profile';

export type CategoryFilter =
  | '전체'
  | '전공서적/필기'
  | '실습복/유니폼'
  | '실습 기자재/공구';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price_krw: number;
  is_free_share: boolean;
  category: string;
  department_badge: string;
  condition_badge: string;
  seller_name: string;
  seller_dept_year: string;
  manner_grade: string;
  manner_score: number;
  campus_zone: string;
  preferred_zones: string[];
  urgency_badge: string | null;
  image_url: string;
  image_urls: string[];
  is_reserved: boolean;
  is_sold: boolean;
  favorites_count: number;
  created_at: string;
}

export interface UserProfile {
  name: string;
  department: string;
  studentYear: string;
  studentIdNumber: string;
  email: string;
  avatarUrl: string;
  verifiedMethod: 'webmail' | 'student_id' | null;
  studentIdCardImageUrl?: string;
  mannerScore: number;
  mannerGrade: string;
  tradeCount: number;
  noShowRate: string;
  compliments: string[];
}

export interface Appointment {
  id: string;
  dateLabel: string;
  timeLabel: string;
  zone: string;
  status: 'confirmed' | 'cancelled';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner' | 'system';
  text?: string;
  imageUrl?: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPriceKrw: number;
  listingIsFreeShare: boolean;
  listingImageUrl: string;
  listingReserved: boolean;
  partnerName: string;
  partnerDeptYear: string;
  partnerAvatarUrl: string;
  partnerMannerScore: number;
  partnerMannerGrade: string;
  selectedSafeZone: string;
  suggestedSlot: {
    dateLabel: string;
    timeLabel: string;
    zone: string;
  };
  appointment: Appointment | null;
  messages: ChatMessage[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  unread: boolean;
  listingId?: string;
}
