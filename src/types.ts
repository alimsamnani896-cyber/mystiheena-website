export type PageRoute =
  | '/'
  | '/about'
  | '/services'
  | '/gallery'
  | '/reviews'
  | '/spell-booking'
  | '/tarot-booking'
  | '/booking-policy'
  | '/contact'
  | '/book'
  | '/admin';

export type BookingKind = 'spell' | 'tarot';
export type IntentGroup = 'love' | 'money' | 'health' | 'general';
export type FilterTag = 'Love' | 'Money' | 'Beauty' | 'Protection' | 'Healing' | 'Career' | 'General';
export type CategoryVisualTheme =
  | 'candle'
  | 'lilith'
  | 'aphrodite'
  | 'expedite'
  | 'kali'
  | 'tarot'
  | 'jar'
  | 'advanced'
  | 'kuber';

export interface ServiceCategoryItem {
  id: number;
  slug: string;
  name: string;
  short_description: string;
  banner_note: string;
  visual_theme: CategoryVisualTheme;
  booking_type: BookingKind;
  image_url: string | null;
  sort_order: number;
  is_active: number;
}

export interface ServiceItem {
  id: number;
  slug: string;
  category_id: number;
  category_slug: string;
  category_label: string;
  subcategory: string;
  name: string;
  short_description: string;
  full_description: string;
  intention_focus: string;
  consultation_format: string;
  intent_group: IntentGroup;
  filter_tag: FilterTag;
  booking_type: BookingKind;
  available_durations: string[];
  image_url: string | null;
  featured: number;
  sort_order: number;
  is_active: number;
}

export interface BookingPackageItem {
  id: number;
  booking_type: BookingKind;
  category_slug: string | null;
  name: string;
  description: string;
  price_inr: number | null;
  duration_label: string;
  is_active: number;
  sort_order: number;
}

export type SpellBookingStatus =
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface SpellBookingItem {
  id: number;
  booking_ref: string;
  full_name: string;
  date_of_birth: string;
  recent_photo_file: string;
  contact_number: string;
  category_name: string;
  service_name: string;
  spell_duration: string;
  main_intention: string;
  situation_brief: string;
  intent_group: IntentGroup;
  partner_full_name: string;
  partner_dob: string;
  partner_photo_file: string | null;
  relationship_status: string;
  love_situation: string;
  business_name: string;
  money_situation: string;
  financial_goal: string;
  healing_recipient_name: string;
  healing_intention: string;
  medical_care_confirmed: number;
  selected_package: string;
  total_amount: string;
  payment_screenshot_file: string;
  additional_notes: string;
  policy_accepted: number;
  payment_verified: number;
  status: SpellBookingStatus;
  admin_notes: string;
  created_at: string;
}

export type TarotBookingStatus =
  | 'Awaiting Confirmation'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface TarotBookingItem {
  id: number;
  booking_ref: string;
  full_name: string;
  date_of_birth: string;
  recent_photo_file: string | null;
  contact_number: string;
  reading_type: string;
  question_count: string;
  questions_text: string;
  intent_group: IntentGroup;
  partner_full_name: string;
  partner_dob: string;
  relationship_background: string;
  relationship_questions: string;
  career_status: string;
  business_details: string;
  career_concern: string;
  selected_package: string;
  total_amount: string;
  payment_screenshot_file: string;
  preferred_date: string;
  preferred_time: string;
  additional_notes: string;
  payment_verified: number;
  status: TarotBookingStatus;
  admin_notes: string;
  created_at: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  caption: string;
  category: 'Tarot & Readings' | 'Spells & Rituals' | 'Spiritual Practices' | 'Behind the Scenes';
  media_type: 'image' | 'video';
  media_url: string;
  featured: number;
  sort_order: number;
  created_at: string;
}

export interface PublicReview {
  id: number;
  customer_name: string;
  rating: number;
  service_name: string;
  review_text: string;
  created_at: string;
}

export interface AdminReview extends PublicReview {
  status: 'published' | 'pending' | 'hidden';
}

export interface BookingItem {
  id: number;
  customer_name: string;
  whatsapp_number: string;
  service_name: string;
  booking_date: string;
  booking_time: string;
  message: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  created_at: string;
}

export interface InquiryItem {
  id: number;
  full_name: string;
  contact_info: string;
  interested_service: string;
  message: string;
  status: 'unread' | 'read' | 'resolved';
  created_at: string;
}

export interface AvailabilityPayload {
  istToday: string;
  timezone: string;
  defaultSlots: string[];
  overrides: Record<
    string,
    {
      isBlocked: boolean;
      customSlots: string[] | null;
    }
  >;
  confirmedSlots: Record<string, string[]>;
}

export interface PractitionerPortrait {
  media_url: string;
  caption: string | null;
  updated_at: string;
}
