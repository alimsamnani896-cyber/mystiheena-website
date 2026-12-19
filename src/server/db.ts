import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildServiceDescriptions,
  CATEGORY_SEEDS,
  SERVICE_SEEDS,
  slugifyText,
} from '../data/catalogueSeed.ts';

export interface ServiceCategoryRecord {
  id: number;
  slug: string;
  name: string;
  short_description: string;
  banner_note: string;
  visual_theme: string;
  booking_type: 'spell' | 'tarot';
  image_url: string | null;
  sort_order: number;
  is_active: number;
}

export interface ServiceRecord {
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
  intent_group: 'love' | 'money' | 'health' | 'general';
  filter_tag: string;
  booking_type: 'spell' | 'tarot';
  available_durations_json: string;
  image_url: string | null;
  featured: number;
  sort_order: number;
  is_active: number;
}

export interface BookingPackageRecord {
  id: number;
  booking_type: 'spell' | 'tarot';
  category_slug: string | null;
  name: string;
  description: string;
  price_inr: number | null;
  duration_label: string;
  is_active: number;
  sort_order: number;
}

export interface SpellBookingRecord {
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
  intent_group: 'love' | 'money' | 'health' | 'general';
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
  status: 'Awaiting Confirmation' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled';
  admin_notes: string;
  created_at: string;
}

export interface TarotBookingRecord {
  id: number;
  booking_ref: string;
  full_name: string;
  date_of_birth: string;
  recent_photo_file: string | null;
  contact_number: string;
  reading_type: string;
  question_count: string;
  questions_text: string;
  intent_group: 'love' | 'money' | 'health' | 'general';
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
  status: 'Awaiting Confirmation' | 'Confirmed' | 'Completed' | 'Cancelled';
  admin_notes: string;
  created_at: string;
}

export interface BookingRecord {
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

export interface ReviewRecord {
  id: number;
  customer_name: string;
  rating: number;
  service_name: string;
  review_text: string;
  status: 'published' | 'pending' | 'hidden';
  created_at: string;
}

export interface InquiryRecord {
  id: number;
  full_name: string;
  contact_info: string;
  interested_service: string;
  message: string;
  status: 'unread' | 'read' | 'resolved';
  created_at: string;
}

export interface GalleryItemRecord {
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

export interface DateOverrideRecord {
  date: string;
  is_blocked: number;
  custom_slots_json: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
export const PRIVATE_UPLOADS_DIR = path.resolve(DATA_DIR, 'private_uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(PRIVATE_UPLOADS_DIR)) {
  fs.mkdirSync(PRIVATE_UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'mystiheena.db');
export const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS service_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    short_description TEXT NOT NULL,
    banner_note TEXT NOT NULL DEFAULT '',
    visual_theme TEXT NOT NULL DEFAULT 'candle',
    booking_type TEXT NOT NULL DEFAULT 'spell' CHECK (booking_type IN ('spell', 'tarot')),
    image_url TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS booking_packages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_type TEXT NOT NULL CHECK (booking_type IN ('spell', 'tarot')),
    category_slug TEXT,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price_inr INTEGER,
    duration_label TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS spell_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    recent_photo_file TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    category_name TEXT NOT NULL DEFAULT '',
    service_name TEXT NOT NULL,
    spell_duration TEXT NOT NULL,
    main_intention TEXT NOT NULL,
    situation_brief TEXT NOT NULL,
    intent_group TEXT NOT NULL DEFAULT 'general' CHECK (intent_group IN ('love', 'money', 'health', 'general')),
    partner_full_name TEXT NOT NULL DEFAULT '',
    partner_dob TEXT NOT NULL DEFAULT '',
    partner_photo_file TEXT,
    relationship_status TEXT NOT NULL DEFAULT '',
    love_situation TEXT NOT NULL DEFAULT '',
    business_name TEXT NOT NULL DEFAULT '',
    money_situation TEXT NOT NULL DEFAULT '',
    financial_goal TEXT NOT NULL DEFAULT '',
    healing_recipient_name TEXT NOT NULL DEFAULT '',
    healing_intention TEXT NOT NULL DEFAULT '',
    medical_care_confirmed INTEGER NOT NULL DEFAULT 0,
    selected_package TEXT NOT NULL DEFAULT '',
    total_amount TEXT NOT NULL DEFAULT '',
    payment_screenshot_file TEXT NOT NULL,
    additional_notes TEXT NOT NULL DEFAULT '',
    policy_accepted INTEGER NOT NULL DEFAULT 0,
    payment_verified INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Awaiting Confirmation' CHECK (status IN ('Awaiting Confirmation', 'Confirmed', 'In Progress', 'Completed', 'Cancelled')),
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tarot_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    recent_photo_file TEXT,
    contact_number TEXT NOT NULL,
    reading_type TEXT NOT NULL,
    question_count TEXT NOT NULL,
    questions_text TEXT NOT NULL,
    intent_group TEXT NOT NULL DEFAULT 'general' CHECK (intent_group IN ('love', 'money', 'health', 'general')),
    partner_full_name TEXT NOT NULL DEFAULT '',
    partner_dob TEXT NOT NULL DEFAULT '',
    relationship_background TEXT NOT NULL DEFAULT '',
    relationship_questions TEXT NOT NULL DEFAULT '',
    career_status TEXT NOT NULL DEFAULT '',
    business_details TEXT NOT NULL DEFAULT '',
    career_concern TEXT NOT NULL DEFAULT '',
    selected_package TEXT NOT NULL DEFAULT '',
    total_amount TEXT NOT NULL DEFAULT '',
    payment_screenshot_file TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_time TEXT NOT NULL DEFAULT '',
    additional_notes TEXT NOT NULL DEFAULT '',
    payment_verified INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Awaiting Confirmation' CHECK (status IN ('Awaiting Confirmation', 'Confirmed', 'Completed', 'Cancelled')),
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_tarot_confirmed_slot
    ON tarot_bookings(preferred_date, preferred_time)
    WHERE status = 'Confirmed' AND preferred_time != '';

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    service_name TEXT NOT NULL,
    booking_date TEXT NOT NULL,
    booking_time TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Cancelled', 'Completed')),
    created_at TEXT NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_confirmed_booking_slot
    ON bookings(booking_date, booking_time)
    WHERE status = 'Confirmed';

  CREATE TABLE IF NOT EXISTS availability_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    default_slots_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS date_overrides (
    date TEXT PRIMARY KEY,
    is_blocked INTEGER NOT NULL DEFAULT 0,
    custom_slots_json TEXT
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    service_name TEXT NOT NULL,
    review_text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'pending', 'hidden')),
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_reviews_status_id
    ON reviews(status, id DESC);

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    contact_info TEXT NOT NULL,
    interested_service TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'resolved')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    caption TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Tarot & Readings', 'Spells & Rituals', 'Spiritual Practices', 'Behind the Scenes')),
    media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
    media_url TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS site_media (
    key TEXT PRIMARY KEY,
    media_url TEXT,
    caption TEXT,
    updated_at TEXT NOT NULL
  );
`);

// Ensure upgraded services table with 9 categories & 285 exact services
{
  const servicesExists = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='services'")
    .get() as { name: string } | undefined;

  let needsCatalogueUpgrade = !servicesExists;
  const legacyImagesByName = new Map<string, string>();

  if (servicesExists) {
    const cols = db.prepare('PRAGMA table_info(services)').all() as Array<{ name: string }>;
    const colNames = new Set(cols.map((c) => c.name));
    if (!colNames.has('category_slug') || !colNames.has('subcategory') || !colNames.has('is_active')) {
      needsCatalogueUpgrade = true;
      const oldRows = db.prepare('SELECT name, image_url FROM services WHERE image_url IS NOT NULL').all() as Array<{
        name: string;
        image_url: string;
      }>;
      for (const r of oldRows) {
        legacyImagesByName.set(r.name.toLowerCase(), r.image_url);
      }
    } else {
      const catCount = (db.prepare('SELECT COUNT(*) as count FROM service_categories').get() as { count: number }).count;
      const svcCount = (db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number }).count;
      if (catCount < 9 || svcCount < 100) {
        needsCatalogueUpgrade = true;
      }
    }
  }

  if (needsCatalogueUpgrade) {
    const FEATURED_NAMES = new Set([
      'Love Reading',
      'Road Opener Spell',
      'Money Jar',
      'Kuber Maha Dhan Attraction Ritual',
      'Aphrodite Love Attraction Spell',
      'Lilith Magnetic Aura Ritual',
    ]);

    const upgradeCatalogue = db.transaction(() => {
      db.exec(`DROP TABLE IF EXISTS services;`);
      db.exec(`
        CREATE TABLE services (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT UNIQUE NOT NULL,
          category_id INTEGER NOT NULL REFERENCES service_categories(id) ON DELETE CASCADE,
          category_slug TEXT NOT NULL,
          category_label TEXT NOT NULL,
          subcategory TEXT NOT NULL,
          name TEXT NOT NULL,
          short_description TEXT NOT NULL,
          full_description TEXT NOT NULL,
          intention_focus TEXT NOT NULL DEFAULT '',
          consultation_format TEXT NOT NULL,
          intent_group TEXT NOT NULL DEFAULT 'general' CHECK (intent_group IN ('love', 'money', 'health', 'general')),
          filter_tag TEXT NOT NULL DEFAULT 'General',
          booking_type TEXT NOT NULL DEFAULT 'spell' CHECK (booking_type IN ('spell', 'tarot')),
          available_durations_json TEXT NOT NULL DEFAULT '[]',
          image_url TEXT,
          featured INTEGER NOT NULL DEFAULT 0,
          sort_order INTEGER NOT NULL DEFAULT 0,
          is_active INTEGER NOT NULL DEFAULT 1
        );
        CREATE INDEX IF NOT EXISTS idx_services_cat_active ON services(category_slug, is_active, sort_order);
      `);

      const catCount = (db.prepare('SELECT COUNT(*) as count FROM service_categories').get() as { count: number }).count;
      if (catCount === 0) {
        const insertCat = db.prepare(`
          INSERT INTO service_categories (slug, name, short_description, banner_note, visual_theme, booking_type, image_url, sort_order, is_active)
          VALUES (?, ?, ?, ?, ?, ?, NULL, ?, 1)
        `);
        for (const cat of CATEGORY_SEEDS) {
          insertCat.run(
            cat.slug,
            cat.name,
            cat.short_description,
            cat.banner_note,
            cat.visual_theme,
            cat.booking_type,
            cat.sort_order
          );
        }
      }

      const catRows = db
        .prepare('SELECT id, slug, name FROM service_categories')
        .all() as Array<{ id: number; slug: string; name: string }>;
      const catBySlug = new Map(catRows.map((c) => [c.slug, c]));

      const insertSvc = db.prepare(`
        INSERT INTO services (
          slug, category_id, category_slug, category_label, subcategory, name,
          short_description, full_description, intention_focus, consultation_format,
          intent_group, filter_tag, booking_type, available_durations_json,
          image_url, featured, sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `);

      const usedSlugs = new Set<string>();
      SERVICE_SEEDS.forEach((seed, idx) => {
        const cat = catBySlug.get(seed.category_slug);
        if (!cat) return;

        let candidateSlug = `${seed.category_slug}--${slugifyText(seed.subcategory)}--${slugifyText(seed.name)}`;
        if (usedSlugs.has(candidateSlug)) {
          candidateSlug = `${candidateSlug}-${idx + 1}`;
        }
        usedSlugs.add(candidateSlug);

        const desc = buildServiceDescriptions(seed, cat.name);
        const existingImage = legacyImagesByName.get(seed.name.toLowerCase()) || null;
        const durationsJson = JSON.stringify(seed.available_durations ?? []);
        const isFeatured = FEATURED_NAMES.has(seed.name) && seed.subcategory !== 'Education & Personal Success Spells' ? 1 : 0;

        insertSvc.run(
          candidateSlug,
          cat.id,
          cat.slug,
          cat.name,
          seed.subcategory,
          seed.name,
          desc.short_description,
          desc.full_description,
          desc.intention_focus,
          desc.consultation_format,
          seed.intent_group,
          seed.filter_tag,
          seed.booking_type,
          durationsJson,
          existingImage,
          isFeatured,
          idx + 1
        );
      });
    });

    upgradeCatalogue();
  }
}

// Seed starter admin-configurable booking packages (with NULL price — no invented prices!)
{
  const pkgCount = (db.prepare('SELECT COUNT(*) as count FROM booking_packages').get() as { count: number }).count;
  if (pkgCount === 0) {
    const insertPkg = db.prepare(`
      INSERT INTO booking_packages (booking_type, category_slug, name, description, price_inr, duration_label, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `);
    insertPkg.run(
      'spell',
      null,
      'Custom Spell Working (Quote Confirmed via Consultation)',
      'Standard custom ritual option when admin pricing is set directly or confirmed via WhatsApp.',
      null,
      '',
      1
    );
    insertPkg.run(
      'tarot',
      'tarot-reading-services',
      'Private Tarot Reading (Quote Confirmed via Consultation)',
      'Admin-configurable tarot reading package option.',
      null,
      '',
      1
    );
    insertPkg.run(
      'tarot',
      null,
      'Paid Consultation',
      'Paid consultation fee as outlined in Booking Policy & Terms.',
      1100,
      '',
      2
    );
  }
}

// Migrate legacy reviews table schema if old columns exist (name/service/comment/approved/rejected)
{
  const reviewCols = db.prepare('PRAGMA table_info(reviews)').all() as Array<{ name: string }>;
  const colNames = new Set(reviewCols.map((c) => c.name));
  const needsMigration =
    colNames.has('name') || colNames.has('service') || colNames.has('comment') || !colNames.has('customer_name');

  if (needsMigration) {
    const migrateReviews = db.transaction(() => {
      db.exec(`
        CREATE TABLE reviews_migrated (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_name TEXT NOT NULL,
          rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
          service_name TEXT NOT NULL,
          review_text TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'pending', 'hidden')),
          created_at TEXT NOT NULL
        );

        INSERT INTO reviews_migrated (id, customer_name, rating, service_name, review_text, status, created_at)
        SELECT
          id,
          name,
          rating,
          service,
          comment,
          CASE status
            WHEN 'approved' THEN 'published'
            WHEN 'rejected' THEN 'hidden'
            ELSE 'pending'
          END,
          created_at
        FROM reviews;

        DROP TABLE reviews;
        ALTER TABLE reviews_migrated RENAME TO reviews;

        CREATE INDEX IF NOT EXISTS idx_reviews_status_id
          ON reviews(status, id DESC);
      `);
    });
    migrateReviews();
  }
}

export function getIstDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

export function getIstTimestampString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${formatter.format(date)} IST`;
}

const DEFAULT_SLOTS = [
  '11:00 AM IST',
  '12:30 PM IST',
  '03:00 PM IST',
  '04:30 PM IST',
  '06:30 PM IST',
  '08:00 PM IST',
];

const existingAvailability = db.prepare('SELECT id FROM availability_settings WHERE id = 1').get();
if (!existingAvailability) {
  db.prepare('INSERT INTO availability_settings (id, default_slots_json) VALUES (1, ?)').run(
    JSON.stringify(DEFAULT_SLOTS)
  );
}

const galleryCountRow = db.prepare('SELECT COUNT(*) as count FROM gallery_items').get() as { count: number };
if (galleryCountRow.count === 0) {
  const createdAt = getIstTimestampString();
  const insertGallery = db.prepare(`
    INSERT INTO gallery_items (title, caption, category, media_type, media_url, featured, sort_order, created_at)
    VALUES (?, ?, ?, 'image', ?, 1, ?, ?)
  `);
  insertGallery.run(
    'Twin Candle & Rose Petal Ritual',
    'Dressed twin ritual candles burning amid rose petals, crystals, and devotional Aphrodite imagery.',
    'Spells & Rituals',
    '/assets/aistudio/WhatsApp_Image_2026-12-12_at_11.31.51_8826bad8.jpeg',
    1,
    createdAt
  );
  insertGallery.run(
    'Violet Flame Intention Work',
    'A dressed violet candle burning brightly alongside lunar phases, chalice, and contemplative altar work.',
    'Spiritual Practices',
    '/assets/aistudio/WhatsApp_Image_2026-12-12_at_11.30.46_1a7d2d41.jpeg',
    2,
    createdAt
  );
}

// Ensure uploaded gallery photographs and ritual videos are present in gallery_items (preserving existing entries)
{
  const createdAt = getIstTimestampString();
  const existingMedia = db
    .prepare('SELECT media_url FROM gallery_items')
    .all() as Array<{ media_url: string }>;
  const existingUrls = new Set(existingMedia.map((m) => m.media_url));

  const insertMedia = db.prepare(`
    INSERT INTO gallery_items (title, caption, category, media_type, media_url, featured, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const seedMediaItems: Array<{
    title: string;
    caption: string;
    category: 'Tarot & Readings' | 'Spells & Rituals' | 'Spiritual Practices' | 'Behind the Scenes';
    media_type: 'image' | 'video';
    media_url: string;
    sort_order: number;
  }> = [
    {
      title: '1212 Portal Candle Ritual',
      caption:
        'Some glimpses of the 1212 portal — three dressed intention candles burning amid sacred herbs and rising incense smoke.',
      category: 'Spells & Rituals',
      media_type: 'video',
      media_url: '/assets/aistudio/WhatsApp_Video_2026-12-12_at_22.05.10_3801f28f.mp4',
      sort_order: 3,
    },
    {
      title: 'Twin Black Candle Cord-Cutting Ritual',
      caption:
        'A cord-cutting intention ritual with dressed black candles, botanical herbs, and sacred release.',
      category: 'Spiritual Practices',
      media_type: 'video',
      media_url: '/assets/aistudio/WhatsApp_Video_2026-12-12_at_22.04.32_b86fc9a9.mp4',
      sort_order: 4,
    },
    {
      title: 'Dual Spell Jar & 7-Knob Flame Ritual',
      caption:
        'Sealed botanical spell jars framed by marigold and white chrysanthemum blossoms beneath lunar phase artwork.',
      category: 'Spells & Rituals',
      media_type: 'image',
      media_url: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.22.36__2__68528b0d.jpeg',
      sort_order: 5,
    },
    {
      title: 'Crimson Hibiscus & Lilith Altar Work',
      caption:
        'Twin dressed bust candles surrounded by bright pink hibiscus blooms, rose petals, and holographic Tarot cards.',
      category: 'Spells & Rituals',
      media_type: 'image',
      media_url: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.34_7eb1ed7c.jpeg',
      sort_order: 6,
    },
    {
      title: 'Tarot Sanctuary & Devotional Offerings',
      caption:
        'Illuminated holographic Tarot deck wall overlooking chalice, rose, planetary sigil parchment, and pomegranate offerings.',
      category: 'Tarot & Readings',
      media_type: 'image',
      media_url: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.35_8fd6cf02.jpeg',
      sort_order: 7,
    },
    {
      title: 'Twin Union Figure & Heart Ritual',
      caption:
        'Sculpted crimson figure candles joined by cinnamon stick and glitter heart flame before the Tarot backdrop.',
      category: 'Spiritual Practices',
      media_type: 'image',
      media_url: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.37_a110da08.jpeg',
      sort_order: 8,
    },
    {
      title: 'Garlanded Sacred Altar Candle Ceremony',
      caption:
        'Full ritual altar adorned with white and crimson flower garlands, glowing multi-wick diyas, and dressed intention candles.',
      category: 'Spells & Rituals',
      media_type: 'video',
      media_url: '/assets/aistudio/WhatsApp_Video_2026-12-15_at_21.23.56_541ee3d2.mp4',
      sort_order: 9,
    },
    {
      title: 'Evening Purple Flame & Incense Blessing',
      caption:
        'Quiet evening altar work featuring violet candle flame, crystal sphere, sacred parchment, and drifting incense smoke.',
      category: 'Behind the Scenes',
      media_type: 'video',
      media_url: '/assets/aistudio/WhatsApp_Video_2026-12-15_at_21.29.29__3__1e97c240.mp4',
      sort_order: 10,
    },
  ];

  for (const item of seedMediaItems) {
    if (!existingUrls.has(item.media_url)) {
      insertMedia.run(
        item.title,
        item.caption,
        item.category,
        item.media_type,
        item.media_url,
        item.sort_order,
        createdAt
      );
    }
  }
}

// Assign genuine matching uploaded photographs to service categories when no custom image is set
{
  const categoryImageMatches: Array<[string, string]> = [
    ['candle-magic-rituals', '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.37_a110da08.jpeg'],
    ['lilith-rituals', '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.34_7eb1ed7c.jpeg'],
    ['aphrodite-rituals', '/assets/aistudio/WhatsApp_Image_2026-12-12_at_11.31.51_8826bad8.jpeg'],
    ['tarot-reading-services', '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.35_8fd6cf02.jpeg'],
    ['spell-jar-rituals', '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.22.36__2__68528b0d.jpeg'],
  ];
  const assignCatImage = db.prepare(
    'UPDATE service_categories SET image_url = ? WHERE slug = ? AND (image_url IS NULL OR image_url = ?)'
  );
  for (const [slug, url] of categoryImageMatches) {
    assignCatImage.run(url, slug, '');
  }
}
