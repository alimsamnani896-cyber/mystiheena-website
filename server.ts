import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { SPELL_DURATIONS, slugifyText } from './src/data/catalogueSeed.ts';
import {
  db,
  getIstDateString,
  getIstTimestampString,
  PRIVATE_UPLOADS_DIR,
  UPLOADS_DIR,
  type BookingPackageRecord,
  type BookingRecord,
  type DateOverrideRecord,
  type GalleryItemRecord,
  type InquiryRecord,
  type ReviewRecord,
  type ServiceCategoryRecord,
  type ServiceRecord,
  type SpellBookingRecord,
  type TarotBookingRecord,
} from './src/server/db.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_EXT_MAP: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_EXT_MAP[file.mimetype] || '';
      const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
      cb(null, safeName);
    },
  }),
  limits: {
    fileSize: 60 * 1024 * 1024, // 60MB
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype) || ALLOWED_VIDEO_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload JPG, PNG, WebP, AVIF, MP4, WebM, or MOV.'));
    }
  },
});

const privateUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, PRIVATE_UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = ALLOWED_EXT_MAP[file.mimetype] || '.jpg';
      const safeName = `prv-${Date.now()}-${crypto.randomUUID()}${ext}`;
      cb(null, safeName);
    },
  }),
  limits: {
    fileSize: 12 * 1024 * 1024, // 12MB per private image
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Please upload a valid image file (JPG, PNG, WebP, or AVIF).'));
    }
  },
});

function safeRemoveUpload(mediaUrl: string | null | undefined): void {
  if (!mediaUrl || !mediaUrl.startsWith('/uploads/')) return;
  const filename = mediaUrl.slice('/uploads/'.length);
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // ignore cleanup error
    }
  }
}

function safeRemovePrivateFile(filename: string | null | undefined): void {
  if (!filename) return;
  const clean = path.basename(filename);
  if (!clean || clean !== filename || clean.includes('..')) return;
  const resolved = path.resolve(PRIVATE_UPLOADS_DIR, clean);
  if (!resolved.startsWith(PRIVATE_UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // ignore cleanup error
    }
  }
}

function cleanupMulterFiles(files: Record<string, Express.Multer.File[]> | undefined): void {
  if (!files) return;
  for (const fieldFiles of Object.values(files)) {
    for (const f of fieldFiles) {
      safeRemovePrivateFile(f.filename);
    }
  }
}

function mapServiceRow(row: ServiceRecord) {
  let availableDurations: string[] = [];
  try {
    const parsed = JSON.parse(row.available_durations_json || '[]');
    if (Array.isArray(parsed)) {
      availableDurations = parsed.filter((d): d is string => typeof d === 'string');
    }
  } catch {
    availableDurations = [];
  }
  return {
    id: row.id,
    slug: row.slug,
    category_id: row.category_id,
    category_slug: row.category_slug,
    category_label: row.category_label,
    subcategory: row.subcategory,
    name: row.name,
    short_description: row.short_description,
    full_description: row.full_description,
    intention_focus: row.intention_focus,
    consultation_format: row.consultation_format,
    intent_group: row.intent_group,
    filter_tag: row.filter_tag,
    booking_type: row.booking_type,
    available_durations: availableDurations,
    image_url: row.image_url,
    featured: row.featured,
    sort_order: row.sort_order,
    is_active: row.is_active,
  };
}

function generateBookingRef(prefix: 'SPL' | 'TRT'): string {
  const ymd = getIstDateString().replace(/-/g, '').slice(2);
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MYS-${prefix}-${ymd}-${rand}`;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function createSessionToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + TOKEN_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPasscode.length > 0) return 'env';
  const row = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  return row ? 'claimed' : 'unclaimed';
}

function getActiveDefaultSlots(): string[] {
  const row = db.prepare('SELECT default_slots_json FROM availability_settings WHERE id = 1').get() as
    | { default_slots_json: string }
    | undefined;
  if (!row) return [];
  try {
    const parsed = JSON.parse(row.default_slots_json);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function getSlotsForDate(dateStr: string): { isBlocked: boolean; slots: string[] } {
  const override = db
    .prepare('SELECT date, is_blocked, custom_slots_json FROM date_overrides WHERE date = ?')
    .get(dateStr) as DateOverrideRecord | undefined;

  if (override?.is_blocked) {
    return { isBlocked: true, slots: [] };
  }
  if (override?.custom_slots_json) {
    try {
      const parsed = JSON.parse(override.custom_slots_json);
      if (Array.isArray(parsed)) {
        return {
          isBlocked: false,
          slots: parsed.filter((s): s is string => typeof s === 'string'),
        };
      }
    } catch {
      // fallback to defaults
    }
  }
  return { isBlocked: false, slots: getActiveDefaultSlots() };
}

function isSlotConfirmedAnywhere(dateStr: string, timeStr: string, ignore?: { table: 'bookings' | 'tarot_bookings'; id: number }): string | null {
  const bRow = db
    .prepare(
      "SELECT id, customer_name FROM bookings WHERE booking_date = ? AND booking_time = ? AND status = 'Confirmed'"
    )
    .get(dateStr, timeStr) as { id: number; customer_name: string } | undefined;

  if (bRow && !(ignore?.table === 'bookings' && ignore.id === bRow.id)) {
    return bRow.customer_name;
  }

  const tRow = db
    .prepare(
      "SELECT id, full_name FROM tarot_bookings WHERE preferred_date = ? AND preferred_time = ? AND status = 'Confirmed'"
    )
    .get(dateStr, timeStr) as { id: number; full_name: string } | undefined;

  if (tRow && !(ignore?.table === 'tarot_bookings' && ignore.id === tRow.id)) {
    return tRow.full_name;
  }

  return null;
}

function isValidDateYmd(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function trimString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

interface PublicReviewRow {
  id: number;
  customer_name: string;
  rating: number;
  service_name: string;
  review_text: string;
  created_at: string;
}

type ReviewStreamEvent =
  | { type: 'review:published'; review: PublicReviewRow }
  | { type: 'review:removed'; id: number };

const reviewStreamClients = new Set<Response>();

function broadcastReviewEvent(event: ReviewStreamEvent): void {
  const payload =
    event.type === 'review:published'
      ? `event: review:published\ndata: ${JSON.stringify(event.review)}\n\n`
      : `event: review:removed\ndata: ${JSON.stringify({ id: event.id })}\n\n`;

  for (const client of reviewStreamClients) {
    try {
      client.write(payload);
    } catch {
      reviewStreamClients.delete(client);
    }
  }
}

const reviewSubmissionHistory = new Map<string, number[]>();
const REVIEW_WINDOW_MS = 15 * 60 * 1000;
const REVIEW_MAX_PER_WINDOW = 5;
const REVIEW_COOLDOWN_MS = 10 * 1000;

function checkReviewRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const recent = (reviewSubmissionHistory.get(ip) || []).filter((ts) => now - ts < REVIEW_WINDOW_MS);
  reviewSubmissionHistory.set(ip, recent);

  if (recent.length > 0) {
    const lastTs = recent[recent.length - 1];
    if (now - lastTs < REVIEW_COOLDOWN_MS) {
      return {
        allowed: false,
        retryAfterSec: Math.ceil((REVIEW_COOLDOWN_MS - (now - lastTs)) / 1000),
      };
    }
  }

  if (recent.length >= REVIEW_MAX_PER_WINDOW) {
    const oldest = recent[0];
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((REVIEW_WINDOW_MS - (now - oldest)) / 1000)),
    };
  }

  return { allowed: true };
}

function recordReviewSubmission(ip: string): void {
  const now = Date.now();
  const recent = (reviewSubmissionHistory.get(ip) || []).filter((ts) => now - ts < REVIEW_WINDOW_MS);
  recent.push(now);
  reviewSubmissionHistory.set(ip, recent);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
    })
  );
  app.use('/uploads', (_req, res) => {
    res.status(404).json({ error: 'File not found' });
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, istDate: getIstDateString() });
  });

  // Public services catalogue (9 categories, 285+ services, admin-configured packages)
  app.get('/api/services', (_req, res) => {
    const categories = db
      .prepare('SELECT * FROM service_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
      .all() as ServiceCategoryRecord[];

    const activeCatSlugs = new Set(categories.map((c) => c.slug));
    const serviceRows = db
      .prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
      .all() as ServiceRecord[];

    const services = serviceRows
      .filter((s) => activeCatSlugs.has(s.category_slug))
      .map(mapServiceRow);

    const packages = db
      .prepare('SELECT * FROM booking_packages WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
      .all() as BookingPackageRecord[];

    res.json({ categories, services, packages });
  });

  // Public site media (e.g., practitioner portrait)
  app.get('/api/site-media', (_req, res) => {
    const portrait = db
      .prepare('SELECT media_url, caption, updated_at FROM site_media WHERE key = ?')
      .get('practitioner_portrait') as { media_url: string | null; caption: string | null; updated_at: string } | undefined;
    res.json({
      practitionerPortrait: portrait?.media_url ? portrait : null,
    });
  });

  // Public gallery
  app.get('/api/gallery', (_req, res) => {
    const items = db
      .prepare('SELECT * FROM gallery_items ORDER BY featured DESC, sort_order ASC, id DESC')
      .all() as GalleryItemRecord[];
    res.json({ items });
  });

  // Public published reviews ONLY (newest first)
  app.get('/api/reviews', (_req, res) => {
    const reviews = db
      .prepare(
        "SELECT id, customer_name, rating, service_name, review_text, created_at FROM reviews WHERE status = 'published' ORDER BY id DESC"
      )
      .all() as PublicReviewRow[];
    res.json({ reviews });
  });

  // Real-time Server-Sent Events stream for live review updates
  app.get('/api/reviews/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    res.write('event: connected\ndata: {}\n\n');
    reviewStreamClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        reviewStreamClients.delete(res);
      }
    }, 25_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      reviewStreamClients.delete(res);
    });
  });

  // Public review submission — validated, stored in SQLite, published immediately & broadcast
  app.post('/api/reviews', (req, res) => {
    const honeypot = trimString(req.body?.website, 200);
    if (honeypot.length > 0) {
      res.status(400).json({ error: 'Unable to verify review submission.' });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rateCheck = checkReviewRateLimit(clientIp);
    if (!rateCheck.allowed) {
      res.status(429).json({
        error: `Please wait ${rateCheck.retryAfterSec || 10} seconds before submitting another review.`,
      });
      return;
    }

    const customerName = trimString(req.body?.customer_name, 100).replace(/\s+/g, ' ');
    const serviceName = trimString(req.body?.service_name, 140).replace(/\s+/g, ' ');
    const reviewText = trimString(req.body?.review_text, 1500);
    const rating = Number(req.body?.rating);

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }
    if (!serviceName || serviceName.length < 2) {
      res.status(400).json({ error: 'Please select the service received.' });
      return;
    }
    if (!reviewText || reviewText.length < 10) {
      res.status(400).json({ error: 'Please write your review (at least 10 characters).' });
      return;
    }

    const urlMatches = reviewText.match(/(https?:\/\/|www\.)/gi);
    if ((urlMatches && urlMatches.length >= 2) || /(.)\1{14,}/.test(reviewText)) {
      res.status(400).json({ error: 'Please enter an authentic consultation reflection without links or repeated characters.' });
      return;
    }

    const createdAt = getIstTimestampString();
    const info = db
      .prepare(
        "INSERT INTO reviews (customer_name, rating, service_name, review_text, status, created_at) VALUES (?, ?, ?, ?, 'published', ?)"
      )
      .run(customerName, rating, serviceName, reviewText, createdAt);

    const createdReview = db
      .prepare(
        'SELECT id, customer_name, rating, service_name, review_text, created_at FROM reviews WHERE id = ?'
      )
      .get(info.lastInsertRowid) as PublicReviewRow | undefined;

    if (!createdReview) {
      res.status(500).json({ error: 'Unable to confirm review storage. Please try again.' });
      return;
    }

    recordReviewSubmission(clientIp);
    broadcastReviewEvent({ type: 'review:published', review: createdReview });

    res.status(201).json({
      review: createdReview,
      message: 'Thank you! Your review has been published successfully.',
    });
  });

  // Public contact inquiry submission
  app.post('/api/inquiries', (req, res) => {
    const fullName = trimString(req.body?.full_name, 120);
    const contactInfo = trimString(req.body?.contact_info, 160);
    const interestedService = trimString(req.body?.interested_service, 140) || 'General Inquiry';
    const message = trimString(req.body?.message, 2000);

    if (!fullName || fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!contactInfo || contactInfo.length < 5) {
      res.status(400).json({ error: 'Please enter your WhatsApp number or email address.' });
      return;
    }
    if (!message || message.length < 5) {
      res.status(400).json({ error: 'Please enter your message.' });
      return;
    }

    const createdAt = getIstTimestampString();
    const info = db
      .prepare(
        "INSERT INTO inquiries (full_name, contact_info, interested_service, message, status, created_at) VALUES (?, ?, ?, ?, 'unread', ?)"
      )
      .run(fullName, contactInfo, interestedService, message, createdAt);

    res.status(201).json({
      id: info.lastInsertRowid,
      message: 'Your inquiry has been received. Mystiheena will respond shortly.',
    });
  });

  // Public availability (no customer PII; merges confirmed slots from both bookings & tarot_bookings)
  app.get('/api/availability', (req, res) => {
    const istToday = getIstDateString();
    const defaultSlots = getActiveDefaultSlots();
    const monthParam = typeof req.query.month === 'string' && /^\d{4}-\d{2}$/.test(req.query.month)
      ? req.query.month
      : istToday.slice(0, 7);

    const overrides = db
      .prepare('SELECT date, is_blocked, custom_slots_json FROM date_overrides WHERE date LIKE ?')
      .all(`${monthParam}-%`) as DateOverrideRecord[];

    const confirmedConsultRows = db
      .prepare(
        "SELECT booking_date, booking_time FROM bookings WHERE status = 'Confirmed' AND booking_date LIKE ?"
      )
      .all(`${monthParam}-%`) as Array<{ booking_date: string; booking_time: string }>;

    const confirmedTarotRows = db
      .prepare(
        "SELECT preferred_date, preferred_time FROM tarot_bookings WHERE status = 'Confirmed' AND preferred_time != '' AND preferred_date LIKE ?"
      )
      .all(`${monthParam}-%`) as Array<{ preferred_date: string; preferred_time: string }>;

    const confirmedSlots: Record<string, string[]> = {};
    for (const row of confirmedConsultRows) {
      if (!confirmedSlots[row.booking_date]) {
        confirmedSlots[row.booking_date] = [];
      }
      if (!confirmedSlots[row.booking_date].includes(row.booking_time)) {
        confirmedSlots[row.booking_date].push(row.booking_time);
      }
    }
    for (const row of confirmedTarotRows) {
      if (!confirmedSlots[row.preferred_date]) {
        confirmedSlots[row.preferred_date] = [];
      }
      if (!confirmedSlots[row.preferred_date].includes(row.preferred_time)) {
        confirmedSlots[row.preferred_date].push(row.preferred_time);
      }
    }

    const overrideMap: Record<string, { isBlocked: boolean; customSlots: string[] | null }> = {};
    for (const ov of overrides) {
      let customSlots: string[] | null = null;
      if (ov.custom_slots_json) {
        try {
          const parsed = JSON.parse(ov.custom_slots_json);
          if (Array.isArray(parsed)) {
            customSlots = parsed.filter((s): s is string => typeof s === 'string');
          }
        } catch {
          customSlots = null;
        }
      }
      overrideMap[ov.date] = {
        isBlocked: Boolean(ov.is_blocked),
        customSlots,
      };
    }

    res.json({
      istToday,
      timezone: 'Asia/Kolkata',
      defaultSlots,
      overrides: overrideMap,
      confirmedSlots,
    });
  });

  // Public Spell Booking creation (files stored privately in data/private_uploads)
  app.post(
    '/api/spell-bookings',
    privateUpload.fields([
      { name: 'recent_photo', maxCount: 1 },
      { name: 'partner_photo', maxCount: 1 },
      { name: 'payment_screenshot', maxCount: 1 },
    ]),
    (req, res) => {
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const fail = (status: number, error: string) => {
        cleanupMulterFiles(files);
        res.status(status).json({ error });
      };

      const fullName = trimString(req.body?.full_name, 120);
      const dateOfBirth = trimString(req.body?.date_of_birth, 30);
      const contactNumber = trimString(req.body?.contact_number, 40);
      const categoryName = trimString(req.body?.category_name, 140);
      const serviceName = trimString(req.body?.service_name, 160);
      const spellDuration = trimString(req.body?.spell_duration, 40);
      const mainIntention = trimString(req.body?.main_intention, 400);
      const situationBrief = trimString(req.body?.situation_brief, 2500);
      const intentRaw = trimString(req.body?.intent_group, 20);
      const intentGroup = ['love', 'money', 'health', 'general'].includes(intentRaw)
        ? (intentRaw as 'love' | 'money' | 'health' | 'general')
        : 'general';

      const partnerFullName = trimString(req.body?.partner_full_name, 120);
      const partnerDob = trimString(req.body?.partner_dob, 30);
      const relationshipStatus = trimString(req.body?.relationship_status, 120);
      const loveSituation = trimString(req.body?.love_situation, 1500);
      const businessName = trimString(req.body?.business_name, 140);
      const moneySituation = trimString(req.body?.money_situation, 1500);
      const financialGoal = trimString(req.body?.financial_goal, 500);
      const healingRecipientName = trimString(req.body?.healing_recipient_name, 120);
      const healingIntention = trimString(req.body?.healing_intention, 1200);
      const medicalCareConfirmed =
        req.body?.medical_care_confirmed === 'true' || req.body?.medical_care_confirmed === '1' ? 1 : 0;

      const selectedPackage = trimString(req.body?.selected_package, 160);
      const totalAmount = trimString(req.body?.total_amount, 80);
      const additionalNotes = trimString(req.body?.additional_notes, 1500);
      const policyAccepted =
        req.body?.policy_accepted === 'true' || req.body?.policy_accepted === '1' ? 1 : 0;

      const recentPhotoFile = files?.recent_photo?.[0]?.filename || '';
      const partnerPhotoFile = files?.partner_photo?.[0]?.filename || null;
      const paymentScreenshotFile = files?.payment_screenshot?.[0]?.filename || '';

      if (!fullName || fullName.length < 2) {
        return fail(400, 'Please enter your full name.');
      }
      if (!dateOfBirth) {
        return fail(400, 'Please provide your date of birth.');
      }
      if (!recentPhotoFile) {
        return fail(400, 'Please upload your recent photograph.');
      }
      if (!contactNumber || contactNumber.replace(/\D/g, '').length < 7) {
        return fail(400, 'Please enter a valid contact / WhatsApp number.');
      }
      if (!serviceName) {
        return fail(400, 'Please select or enter the spell / ritual name.');
      }
      if (!spellDuration || (!SPELL_DURATIONS.includes(spellDuration) && spellDuration.length > 40)) {
        return fail(400, 'Please select a valid spell duration.');
      }
      if (!mainIntention || mainIntention.length < 3) {
        return fail(400, 'Please enter your main intention or purpose.');
      }
      if (!situationBrief || situationBrief.length < 5) {
        return fail(400, 'Please provide a brief explanation of your situation.');
      }
      if (intentGroup === 'health' && medicalCareConfirmed !== 1) {
        return fail(400, 'Please confirm that appropriate medical care is being followed.');
      }
      if (!paymentScreenshotFile) {
        return fail(400, 'Please upload your advance payment screenshot.');
      }
      if (policyAccepted !== 1) {
        return fail(400, 'You must read and agree to the Spell Booking Policy & Terms.');
      }

      const bookingRef = generateBookingRef('SPL');
      const createdAt = getIstTimestampString();

      const info = db
        .prepare(
          `INSERT INTO spell_bookings (
            booking_ref, full_name, date_of_birth, recent_photo_file, contact_number,
            category_name, service_name, spell_duration, main_intention, situation_brief,
            intent_group, partner_full_name, partner_dob, partner_photo_file,
            relationship_status, love_situation, business_name, money_situation,
            financial_goal, healing_recipient_name, healing_intention, medical_care_confirmed,
            selected_package, total_amount, payment_screenshot_file, additional_notes,
            policy_accepted, payment_verified, status, admin_notes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 'Awaiting Confirmation', '', ?)`
        )
        .run(
          bookingRef,
          fullName,
          dateOfBirth,
          recentPhotoFile,
          contactNumber,
          categoryName,
          serviceName,
          spellDuration,
          mainIntention,
          situationBrief,
          intentGroup,
          partnerFullName,
          partnerDob,
          partnerPhotoFile,
          relationshipStatus,
          loveSituation,
          businessName,
          moneySituation,
          financialGoal,
          healingRecipientName,
          healingIntention,
          medicalCareConfirmed,
          selectedPackage,
          totalAmount,
          paymentScreenshotFile,
          additionalNotes,
          createdAt
        );

      res.status(201).json({
        id: info.lastInsertRowid,
        booking_ref: bookingRef,
        status: 'Awaiting Confirmation',
        created_at: createdAt,
      });
    }
  );

  // Public Tarot Booking creation (private files + double-booking check)
  app.post(
    '/api/tarot-bookings',
    privateUpload.fields([
      { name: 'recent_photo', maxCount: 1 },
      { name: 'payment_screenshot', maxCount: 1 },
    ]),
    (req, res) => {
      const files = req.files as Record<string, Express.Multer.File[]> | undefined;
      const fail = (status: number, error: string) => {
        cleanupMulterFiles(files);
        res.status(status).json({ error });
      };

      const fullName = trimString(req.body?.full_name, 120);
      const dateOfBirth = trimString(req.body?.date_of_birth, 30);
      const contactNumber = trimString(req.body?.contact_number, 40);
      const readingType = trimString(req.body?.reading_type, 160);
      const questionCount = trimString(req.body?.question_count, 40);
      const questionsText = trimString(req.body?.questions_text, 2500);
      const intentRaw = trimString(req.body?.intent_group, 20);
      const intentGroup = ['love', 'money', 'health', 'general'].includes(intentRaw)
        ? (intentRaw as 'love' | 'money' | 'health' | 'general')
        : 'general';

      const partnerFullName = trimString(req.body?.partner_full_name, 120);
      const partnerDob = trimString(req.body?.partner_dob, 30);
      const relationshipBackground = trimString(req.body?.relationship_background, 1500);
      const relationshipQuestions = trimString(req.body?.relationship_questions, 1500);
      const careerStatus = trimString(req.body?.career_status, 200);
      const businessDetails = trimString(req.body?.business_details, 1000);
      const careerConcern = trimString(req.body?.career_concern, 1500);

      const selectedPackage = trimString(req.body?.selected_package, 160);
      const totalAmount = trimString(req.body?.total_amount, 80);
      const preferredDate = trimString(req.body?.preferred_date, 20);
      const preferredTime = trimString(req.body?.preferred_time, 40);
      const additionalNotes = trimString(req.body?.additional_notes, 1500);

      const recentPhotoFile = files?.recent_photo?.[0]?.filename || null;
      const paymentScreenshotFile = files?.payment_screenshot?.[0]?.filename || '';

      if (!fullName || fullName.length < 2) {
        return fail(400, 'Please enter your full name.');
      }
      if (!dateOfBirth) {
        return fail(400, 'Please provide your date of birth.');
      }
      if (!contactNumber || contactNumber.replace(/\D/g, '').length < 7) {
        return fail(400, 'Please enter a valid contact / WhatsApp number.');
      }
      if (!readingType) {
        return fail(400, 'Please select the Tarot reading type.');
      }
      if (!questionCount) {
        return fail(400, 'Please indicate the number of questions.');
      }
      if (!questionsText || questionsText.length < 5) {
        return fail(400, 'Please enter your Tarot reading questions.');
      }
      if (!isValidDateYmd(preferredDate)) {
        return fail(400, 'Please select a valid preferred appointment date.');
      }

      const istToday = getIstDateString();
      if (preferredDate < istToday) {
        return fail(400, 'Past dates cannot be booked. Please select an available date in IST.');
      }

      const { isBlocked, slots } = getSlotsForDate(preferredDate);
      if (isBlocked) {
        return fail(400, 'Selected date is unavailable. Please choose an open date.');
      }
      if (!preferredTime || !slots.includes(preferredTime)) {
        return fail(400, 'Please select an available IST time slot for this date.');
      }

      const conflictName = isSlotConfirmedAnywhere(preferredDate, preferredTime);
      if (conflictName) {
        return fail(
          409,
          'This date and time slot is already confirmed for another client. Please choose another available slot.'
        );
      }

      if (!paymentScreenshotFile) {
        return fail(400, 'Please upload your advance payment screenshot.');
      }

      const bookingRef = generateBookingRef('TRT');
      const createdAt = getIstTimestampString();

      const info = db
        .prepare(
          `INSERT INTO tarot_bookings (
            booking_ref, full_name, date_of_birth, recent_photo_file, contact_number,
            reading_type, question_count, questions_text, intent_group,
            partner_full_name, partner_dob, relationship_background, relationship_questions,
            career_status, business_details, career_concern,
            selected_package, total_amount, payment_screenshot_file,
            preferred_date, preferred_time, additional_notes,
            payment_verified, status, admin_notes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Awaiting Confirmation', '', ?)`
        )
        .run(
          bookingRef,
          fullName,
          dateOfBirth,
          recentPhotoFile,
          contactNumber,
          readingType,
          questionCount,
          questionsText,
          intentGroup,
          partnerFullName,
          partnerDob,
          relationshipBackground,
          relationshipQuestions,
          careerStatus,
          businessDetails,
          careerConcern,
          selectedPackage,
          totalAmount,
          paymentScreenshotFile,
          preferredDate,
          preferredTime,
          additionalNotes,
          createdAt
        );

      res.status(201).json({
        id: info.lastInsertRowid,
        booking_ref: bookingRef,
        status: 'Awaiting Confirmation',
        created_at: createdAt,
      });
    }
  );

  // Public booking request creation (always Pending)
  app.post('/api/bookings', (req, res) => {
    const customerName = trimString(req.body?.customer_name, 120);
    const whatsappNumber = trimString(req.body?.whatsapp_number, 40);
    const serviceName = trimString(req.body?.service_name, 160);
    const bookingDate = trimString(req.body?.booking_date, 20);
    const bookingTime = trimString(req.body?.booking_time, 40);
    const message = trimString(req.body?.message, 1500);

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!whatsappNumber || whatsappNumber.replace(/\D/g, '').length < 7) {
      res.status(400).json({ error: 'Please enter a valid WhatsApp number.' });
      return;
    }
    if (!serviceName) {
      res.status(400).json({ error: 'Please select a service.' });
      return;
    }
    if (!isValidDateYmd(bookingDate)) {
      res.status(400).json({ error: 'Please select a valid consultation date.' });
      return;
    }

    const istToday = getIstDateString();
    if (bookingDate < istToday) {
      res.status(400).json({ error: 'Past dates cannot be booked. Please choose today or a future date (IST).' });
      return;
    }

    const { isBlocked, slots } = getSlotsForDate(bookingDate);
    if (isBlocked) {
      res.status(400).json({ error: 'Selected date is unavailable. Please choose another date.' });
      return;
    }
    if (!bookingTime || !slots.includes(bookingTime)) {
      res.status(400).json({ error: 'Selected time slot is unavailable for this date.' });
      return;
    }

    if (isSlotConfirmedAnywhere(bookingDate, bookingTime)) {
      res.status(409).json({
        error: 'This time slot has just been confirmed for another consultation. Please select a different slot.',
      });
      return;
    }

    const createdAt = getIstTimestampString();
    const info = db
      .prepare(
        `INSERT INTO bookings (customer_name, whatsapp_number, service_name, booking_date, booking_time, message, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)`
      )
      .run(customerName, whatsappNumber, serviceName, bookingDate, bookingTime, message, createdAt);

    res.status(201).json({
      id: info.lastInsertRowid,
      status: 'Pending',
      created_at: createdAt,
    });
  });

  // --- ADMIN AUTH ---
  app.get('/api/admin/auth-status', (req, res) => {
    const mode = getAuthMode();
    const token = extractBearerToken(req);
    const authenticated = Boolean(token && verifySessionToken(token));
    res.json({ mode, authenticated });
  });

  app.post('/api/admin/claim', (req, res) => {
    const mode = getAuthMode();
    if (mode !== 'unclaimed') {
      res.status(403).json({ error: 'Admin access is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8) {
      res.status(400).json({ error: 'Please choose an admin password of at least 8 characters.' });
      return;
    }
    const hash = hashPassword(password);
    const now = getIstTimestampString();
    db.prepare('INSERT INTO admin_credentials (id, password_hash, updated_at) VALUES (1, ?, ?)').run(
      hash,
      now
    );
    const token = createSessionToken();
    res.status(201).json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your admin passcode.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      if (!verifyEnvPasscode(passcode, envPasscode)) {
        res.status(401).json({ error: 'Incorrect passcode.' });
        return;
      }
      res.json({ token: createSessionToken(), mode: 'env' });
      return;
    }

    const row = db.prepare('SELECT password_hash FROM admin_credentials WHERE id = 1').get() as
      | { password_hash: string }
      | undefined;
    if (!row) {
      res.status(409).json({ error: 'Admin passcode has not been set up yet.' });
      return;
    }
    if (!verifyPasswordHash(passcode, row.password_hash)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }
    res.json({ token: createSessionToken(), mode: 'claimed' });
  });

  // --- ADMIN PRIVATE FILE ACCESS (Strictly protected; never public) ---
  app.get('/api/admin/private-file/:filename', requireAdmin, (req, res) => {
    const rawName = String(req.params.filename || '');
    const safeBase = path.basename(rawName);
    if (!safeBase || safeBase !== rawName || safeBase.includes('..')) {
      res.status(400).json({ error: 'Invalid file name.' });
      return;
    }
    const resolved = path.resolve(PRIVATE_UPLOADS_DIR, safeBase);
    if (!resolved.startsWith(PRIVATE_UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Private file not found.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(resolved);
  });

  // --- ADMIN CONSULTATION BOOKINGS ---
  app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
    const bookings = db.prepare('SELECT * FROM bookings ORDER BY id DESC').all() as BookingRecord[];
    res.json({ bookings });
  });

  app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    if (!['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(status)) {
      res.status(400).json({ error: 'Invalid booking status.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id) as BookingRecord | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (status === 'Confirmed') {
      const conflictName = isSlotConfirmedAnywhere(existing.booking_date, existing.booking_time, {
        table: 'bookings',
        id,
      });
      if (conflictName) {
        res.status(409).json({
          error: `Slot already confirmed for ${conflictName} on ${existing.booking_date} at ${existing.booking_time}.`,
        });
        return;
      }
    }

    try {
      db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
      const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
      res.json({ booking: updated });
    } catch {
      res.status(409).json({ error: 'This time slot is already confirmed for another consultation.' });
    }
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // --- ADMIN SPELL BOOKINGS ---
  app.get('/api/admin/spell-bookings', requireAdmin, (_req, res) => {
    const bookings = db
      .prepare('SELECT * FROM spell_bookings ORDER BY id DESC')
      .all() as SpellBookingRecord[];
    res.json({ bookings });
  });

  app.patch('/api/admin/spell-bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid spell booking ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM spell_bookings WHERE id = ?').get(id) as
      | SpellBookingRecord
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Spell booking not found.' });
      return;
    }

    const nextStatus =
      typeof req.body?.status === 'string' &&
      ['Awaiting Confirmation', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].includes(req.body.status)
        ? req.body.status
        : existing.status;

    const paymentVerified =
      typeof req.body?.payment_verified === 'boolean'
        ? req.body.payment_verified
          ? 1
          : 0
        : existing.payment_verified;

    const adminNotes =
      typeof req.body?.admin_notes === 'string'
        ? req.body.admin_notes.trim().slice(0, 2000)
        : existing.admin_notes;

    const totalAmount =
      typeof req.body?.total_amount === 'string'
        ? req.body.total_amount.trim().slice(0, 80)
        : existing.total_amount;

    db.prepare(
      'UPDATE spell_bookings SET status = ?, payment_verified = ?, admin_notes = ?, total_amount = ? WHERE id = ?'
    ).run(nextStatus, paymentVerified, adminNotes, totalAmount, id);

    const updated = db.prepare('SELECT * FROM spell_bookings WHERE id = ?').get(id);
    res.json({ booking: updated });
  });

  app.delete('/api/admin/spell-bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid spell booking ID.' });
      return;
    }
    const existing = db
      .prepare('SELECT recent_photo_file, partner_photo_file, payment_screenshot_file FROM spell_bookings WHERE id = ?')
      .get(id) as
      | { recent_photo_file: string; partner_photo_file: string | null; payment_screenshot_file: string }
      | undefined;

    if (existing) {
      safeRemovePrivateFile(existing.recent_photo_file);
      safeRemovePrivateFile(existing.partner_photo_file);
      safeRemovePrivateFile(existing.payment_screenshot_file);
      db.prepare('DELETE FROM spell_bookings WHERE id = ?').run(id);
    }
    res.json({ ok: true });
  });

  // --- ADMIN TAROT BOOKINGS ---
  app.get('/api/admin/tarot-bookings', requireAdmin, (_req, res) => {
    const bookings = db
      .prepare('SELECT * FROM tarot_bookings ORDER BY id DESC')
      .all() as TarotBookingRecord[];
    res.json({ bookings });
  });

  app.patch('/api/admin/tarot-bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid tarot booking ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM tarot_bookings WHERE id = ?').get(id) as
      | TarotBookingRecord
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Tarot booking not found.' });
      return;
    }

    const nextStatus =
      typeof req.body?.status === 'string' &&
      ['Awaiting Confirmation', 'Confirmed', 'Completed', 'Cancelled'].includes(req.body.status)
        ? req.body.status
        : existing.status;

    if (nextStatus === 'Confirmed' && existing.preferred_time) {
      const conflictName = isSlotConfirmedAnywhere(existing.preferred_date, existing.preferred_time, {
        table: 'tarot_bookings',
        id,
      });
      if (conflictName) {
        res.status(409).json({
          error: `Slot already confirmed for ${conflictName} on ${existing.preferred_date} at ${existing.preferred_time}.`,
        });
        return;
      }
    }

    const paymentVerified =
      typeof req.body?.payment_verified === 'boolean'
        ? req.body.payment_verified
          ? 1
          : 0
        : existing.payment_verified;

    const adminNotes =
      typeof req.body?.admin_notes === 'string'
        ? req.body.admin_notes.trim().slice(0, 2000)
        : existing.admin_notes;

    const totalAmount =
      typeof req.body?.total_amount === 'string'
        ? req.body.total_amount.trim().slice(0, 80)
        : existing.total_amount;

    try {
      db.prepare(
        'UPDATE tarot_bookings SET status = ?, payment_verified = ?, admin_notes = ?, total_amount = ? WHERE id = ?'
      ).run(nextStatus, paymentVerified, adminNotes, totalAmount, id);

      const updated = db.prepare('SELECT * FROM tarot_bookings WHERE id = ?').get(id);
      res.json({ booking: updated });
    } catch {
      res.status(409).json({ error: 'This appointment slot is already confirmed.' });
    }
  });

  app.delete('/api/admin/tarot-bookings/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid tarot booking ID.' });
      return;
    }
    const existing = db
      .prepare('SELECT recent_photo_file, payment_screenshot_file FROM tarot_bookings WHERE id = ?')
      .get(id) as
      | { recent_photo_file: string | null; payment_screenshot_file: string }
      | undefined;

    if (existing) {
      safeRemovePrivateFile(existing.recent_photo_file);
      safeRemovePrivateFile(existing.payment_screenshot_file);
      db.prepare('DELETE FROM tarot_bookings WHERE id = ?').run(id);
    }
    res.json({ ok: true });
  });

  // --- ADMIN AVAILABILITY ---
  app.get('/api/admin/availability', requireAdmin, (_req, res) => {
    const defaultSlots = getActiveDefaultSlots();
    const overrides = db
      .prepare('SELECT date, is_blocked, custom_slots_json FROM date_overrides ORDER BY date ASC')
      .all() as DateOverrideRecord[];

    res.json({
      defaultSlots,
      overrides: overrides.map((ov) => ({
        date: ov.date,
        isBlocked: Boolean(ov.is_blocked),
        customSlots: ov.custom_slots_json ? (JSON.parse(ov.custom_slots_json) as string[]) : null,
      })),
    });
  });

  app.put('/api/admin/availability/defaults', requireAdmin, (req, res) => {
    const rawSlots = req.body?.slots;
    if (!Array.isArray(rawSlots)) {
      res.status(400).json({ error: 'Slots must be an array.' });
      return;
    }
    const cleanSlots = Array.from(
      new Set(
        rawSlots
          .filter((s): s is string => typeof s === 'string')
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length <= 40)
      )
    );
    db.prepare('UPDATE availability_settings SET default_slots_json = ? WHERE id = 1').run(
      JSON.stringify(cleanSlots)
    );
    res.json({ defaultSlots: cleanSlots });
  });

  app.put('/api/admin/availability/override', requireAdmin, (req, res) => {
    const date = trimString(req.body?.date, 20);
    const isBlocked = Boolean(req.body?.isBlocked);
    const customSlotsRaw = req.body?.customSlots;
    const clear = Boolean(req.body?.clear);

    if (!isValidDateYmd(date)) {
      res.status(400).json({ error: 'Valid YYYY-MM-DD date required.' });
      return;
    }

    if (clear) {
      db.prepare('DELETE FROM date_overrides WHERE date = ?').run(date);
      res.json({ ok: true });
      return;
    }

    let customSlotsJson: string | null = null;
    if (Array.isArray(customSlotsRaw)) {
      const clean = Array.from(
        new Set(
          customSlotsRaw
            .filter((s): s is string => typeof s === 'string')
            .map((s) => s.trim())
            .filter((s) => s.length > 0 && s.length <= 40)
        )
      );
      customSlotsJson = JSON.stringify(clean);
    }

    db.prepare(
      `INSERT INTO date_overrides (date, is_blocked, custom_slots_json)
       VALUES (?, ?, ?)
       ON CONFLICT(date) DO UPDATE SET is_blocked = excluded.is_blocked, custom_slots_json = excluded.custom_slots_json`
    ).run(date, isBlocked ? 1 : 0, customSlotsJson);

    res.json({ ok: true });
  });

  // --- ADMIN REVIEWS ---
  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    const reviews = db
      .prepare(
        'SELECT id, customer_name, rating, service_name, review_text, status, created_at FROM reviews ORDER BY id DESC'
      )
      .all() as ReviewRecord[];
    res.json({ reviews });
  });

  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid review ID.' });
      return;
    }
    if (!['published', 'pending', 'hidden'].includes(status)) {
      res.status(400).json({ error: 'Invalid review status.' });
      return;
    }

    const existing = db.prepare('SELECT id FROM reviews WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }

    db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, id);
    const updated = db
      .prepare(
        'SELECT id, customer_name, rating, service_name, review_text, status, created_at FROM reviews WHERE id = ?'
      )
      .get(id) as ReviewRecord;

    if (updated.status === 'published') {
      broadcastReviewEvent({
        type: 'review:published',
        review: {
          id: updated.id,
          customer_name: updated.customer_name,
          rating: updated.rating,
          service_name: updated.service_name,
          review_text: updated.review_text,
          created_at: updated.created_at,
        },
      });
    } else {
      broadcastReviewEvent({ type: 'review:removed', id: updated.id });
    }

    res.json({ review: updated });
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid review ID.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM reviews WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Review not found.' });
      return;
    }
    db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
    broadcastReviewEvent({ type: 'review:removed', id });
    res.json({ ok: true });
  });

  // --- ADMIN INQUIRIES ---
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all() as InquiryRecord[];
    res.json({ inquiries });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = req.body?.status;
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    if (!['unread', 'read', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
    const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.json({ inquiry: updated });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID.' });
      return;
    }
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // --- ADMIN GALLERY & PRACTITIONER MEDIA ---
  app.post('/api/admin/gallery', requireAdmin, upload.single('media'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Please select a photograph or video file to upload.' });
      return;
    }

    const title = trimString(req.body?.title, 140) || 'Untitled Archive';
    const caption = trimString(req.body?.caption, 500);
    const categoryRaw = trimString(req.body?.category, 60);
    const validCategories = [
      'Tarot & Readings',
      'Spells & Rituals',
      'Spiritual Practices',
      'Behind the Scenes',
    ];
    const category = validCategories.includes(categoryRaw) ? categoryRaw : 'Tarot & Readings';
    const featured = req.body?.featured === 'true' || req.body?.featured === '1' ? 1 : 0;
    const mediaType = ALLOWED_VIDEO_MIMES.has(req.file.mimetype) ? 'video' : 'image';
    const mediaUrl = `/uploads/${req.file.filename}`;
    const createdAt = getIstTimestampString();

    const info = db
      .prepare(
        `INSERT INTO gallery_items (title, caption, category, media_type, media_url, featured, sort_order, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?)`
      )
      .run(title, caption, category, mediaType, mediaUrl, featured, createdAt);

    const item = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ item });
  });

  app.patch('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid gallery ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(id) as
      | GalleryItemRecord
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }

    const title = trimString(req.body?.title, 140) || existing.title;
    const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim().slice(0, 500) : existing.caption;
    const categoryRaw = trimString(req.body?.category, 60);
    const validCategories = [
      'Tarot & Readings',
      'Spells & Rituals',
      'Spiritual Practices',
      'Behind the Scenes',
    ];
    const category = validCategories.includes(categoryRaw) ? categoryRaw : existing.category;
    const featured =
      typeof req.body?.featured === 'boolean' ? (req.body.featured ? 1 : 0) : existing.featured;

    db.prepare('UPDATE gallery_items SET title = ?, caption = ?, category = ?, featured = ? WHERE id = ?').run(
      title,
      caption,
      category,
      featured,
      id
    );
    const updated = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(id);
    res.json({ item: updated });
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid gallery ID.' });
      return;
    }
    const existing = db.prepare('SELECT media_url FROM gallery_items WHERE id = ?').get(id) as
      | { media_url: string }
      | undefined;
    if (existing) {
      safeRemoveUpload(existing.media_url);
      db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/practitioner-photo', requireAdmin, upload.single('media'), (req, res) => {
    if (!req.file || !ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
      if (req.file) safeRemoveUpload(`/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'Please upload a valid portrait photograph (JPG, PNG, WebP, or AVIF).' });
      return;
    }

    const previous = db
      .prepare('SELECT media_url FROM site_media WHERE key = ?')
      .get('practitioner_portrait') as { media_url: string | null } | undefined;
    if (previous?.media_url) {
      safeRemoveUpload(previous.media_url);
    }

    const mediaUrl = `/uploads/${req.file.filename}`;
    const caption = trimString(req.body?.caption, 240) || 'Mystiheena · Delhi, India';
    const updatedAt = getIstTimestampString();

    db.prepare(
      `INSERT INTO site_media (key, media_url, caption, updated_at)
       VALUES ('practitioner_portrait', ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET media_url = excluded.media_url, caption = excluded.caption, updated_at = excluded.updated_at`
    ).run(mediaUrl, caption, updatedAt);

    res.json({ practitionerPortrait: { media_url: mediaUrl, caption, updated_at: updatedAt } });
  });

  app.delete('/api/admin/practitioner-photo', requireAdmin, (_req, res) => {
    const previous = db
      .prepare('SELECT media_url FROM site_media WHERE key = ?')
      .get('practitioner_portrait') as { media_url: string | null } | undefined;
    if (previous?.media_url) {
      safeRemoveUpload(previous.media_url);
    }
    db.prepare('DELETE FROM site_media WHERE key = ?').run('practitioner_portrait');
    res.json({ ok: true });
  });

  // --- ADMIN CATALOGUE (Categories, Services, Packages) ---
  app.get('/api/admin/catalogue', requireAdmin, (_req, res) => {
    const categories = db
      .prepare('SELECT * FROM service_categories ORDER BY sort_order ASC, id ASC')
      .all() as ServiceCategoryRecord[];
    const services = (
      db.prepare('SELECT * FROM services ORDER BY category_slug ASC, sort_order ASC, id ASC').all() as ServiceRecord[]
    ).map(mapServiceRow);
    const packages = db
      .prepare('SELECT * FROM booking_packages ORDER BY sort_order ASC, id ASC')
      .all() as BookingPackageRecord[];

    res.json({ categories, services, packages });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = trimString(req.body?.name, 140);
    const shortDescription = trimString(req.body?.short_description, 400);
    const bannerNote = trimString(req.body?.banner_note, 300);
    const visualTheme = trimString(req.body?.visual_theme, 30) || 'candle';
    const bookingType = req.body?.booking_type === 'tarot' ? 'tarot' : 'spell';
    if (!name || !shortDescription) {
      res.status(400).json({ error: 'Category name and short description are required.' });
      return;
    }

    const baseSlug = slugifyText(name) || `category-${Date.now()}`;
    const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM service_categories').get() as { m: number }
    ).m;

    const info = db
      .prepare(
        `INSERT INTO service_categories (slug, name, short_description, banner_note, visual_theme, booking_type, image_url, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, 1)`
      )
      .run(slug, name, shortDescription, bannerNote, visualTheme, bookingType, maxOrder + 1);

    const category = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ category });
  });

  app.put('/api/admin/categories/reorder', requireAdmin, (req, res) => {
    const orderedIds = req.body?.orderedIds;
    if (!Array.isArray(orderedIds)) {
      res.status(400).json({ error: 'orderedIds must be an array.' });
      return;
    }
    const updateStmt = db.prepare('UPDATE service_categories SET sort_order = ? WHERE id = ?');
    const applyOrder = db.transaction((ids: unknown[]) => {
      ids.forEach((rawId, idx) => {
        const id = Number(rawId);
        if (Number.isInteger(id) && id > 0) {
          updateStmt.run(idx + 1, id);
        }
      });
    });
    applyOrder(orderedIds);
    const categories = db.prepare('SELECT * FROM service_categories ORDER BY sort_order ASC, id ASC').all();
    res.json({ categories });
  });

  app.patch('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(id) as
      | ServiceCategoryRecord
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }

    const name = trimString(req.body?.name, 140) || existing.name;
    const shortDescription = trimString(req.body?.short_description, 400) || existing.short_description;
    const bannerNote =
      typeof req.body?.banner_note === 'string' ? req.body.banner_note.trim().slice(0, 300) : existing.banner_note;
    const bookingType =
      req.body?.booking_type === 'tarot' || req.body?.booking_type === 'spell'
        ? req.body.booking_type
        : existing.booking_type;
    const isActive =
      typeof req.body?.is_active === 'boolean' ? (req.body.is_active ? 1 : 0) : existing.is_active;
    const sortOrder =
      typeof req.body?.sort_order === 'number' && Number.isFinite(req.body.sort_order)
        ? Math.round(req.body.sort_order)
        : existing.sort_order;

    db.prepare(
      `UPDATE service_categories SET name = ?, short_description = ?, banner_note = ?, booking_type = ?, is_active = ?, sort_order = ? WHERE id = ?`
    ).run(name, shortDescription, bannerNote, bookingType, isActive, sortOrder, id);

    if (name !== existing.name) {
      db.prepare('UPDATE services SET category_label = ? WHERE category_id = ?').run(name, id);
    }

    const updated = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(id);
    res.json({ category: updated });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM service_categories WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    db.prepare('DELETE FROM service_categories WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // --- ADMIN SERVICES ---
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const categoryId = Number(req.body?.category_id);
    const name = trimString(req.body?.name, 140);
    const subcategory = trimString(req.body?.subcategory, 140) || 'General';
    const shortDescription = trimString(req.body?.short_description, 400);
    const fullDescription = trimString(req.body?.full_description, 2000) || shortDescription;
    const intentionFocus = trimString(req.body?.intention_focus, 400);
    const consultationFormat =
      trimString(req.body?.consultation_format, 200) || 'Private Consultation';
    const intentRaw = trimString(req.body?.intent_group, 20);
    const intentGroup = ['love', 'money', 'health', 'general'].includes(intentRaw) ? intentRaw : 'general';
    const filterTag = trimString(req.body?.filter_tag, 40) || 'General';

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      res.status(400).json({ error: 'Please choose a valid category.' });
      return;
    }
    const category = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(categoryId) as
      | ServiceCategoryRecord
      | undefined;
    if (!category) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    if (!name || !shortDescription) {
      res.status(400).json({ error: 'Service name and short description are required.' });
      return;
    }

    const availableDurations = Array.isArray(req.body?.available_durations)
      ? req.body.available_durations.filter((d: unknown): d is string => typeof d === 'string' && d.trim().length > 0)
      : [];

    const slug = `${category.slug}--${slugifyText(name)}-${crypto.randomBytes(2).toString('hex')}`;
    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM services WHERE category_id = ?').get(categoryId) as {
        m: number;
      }
    ).m;

    const info = db
      .prepare(
        `INSERT INTO services (
          slug, category_id, category_slug, category_label, subcategory, name,
          short_description, full_description, intention_focus, consultation_format,
          intent_group, filter_tag, booking_type, available_durations_json,
          image_url, featured, sort_order, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, ?, 1)`
      )
      .run(
        slug,
        category.id,
        category.slug,
        category.name,
        subcategory,
        name,
        shortDescription,
        fullDescription,
        intentionFocus,
        consultationFormat,
        intentGroup,
        filterTag,
        category.booking_type,
        JSON.stringify(availableDurations),
        maxOrder + 1
      );

    const created = db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid) as ServiceRecord;
    res.status(201).json({ service: mapServiceRow(created) });
  });

  app.patch('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as ServiceRecord | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }

    const name = trimString(req.body?.name, 140) || existing.name;
    const subcategory = trimString(req.body?.subcategory, 140) || existing.subcategory;
    const shortDescription =
      trimString(req.body?.short_description, 400) || existing.short_description;
    const fullDescription =
      trimString(req.body?.full_description, 2000) || existing.full_description;
    const intentionFocus =
      typeof req.body?.intention_focus === 'string'
        ? req.body.intention_focus.trim().slice(0, 500)
        : existing.intention_focus;
    const consultationFormat =
      trimString(req.body?.consultation_format, 200) || existing.consultation_format;
    const intentGroup =
      typeof req.body?.intent_group === 'string' &&
      ['love', 'money', 'health', 'general'].includes(req.body.intent_group)
        ? req.body.intent_group
        : existing.intent_group;
    const filterTag = trimString(req.body?.filter_tag, 40) || existing.filter_tag;
    const featured =
      typeof req.body?.featured === 'boolean' ? (req.body.featured ? 1 : 0) : existing.featured;
    const isActive =
      typeof req.body?.is_active === 'boolean' ? (req.body.is_active ? 1 : 0) : existing.is_active;

    let durationsJson = existing.available_durations_json;
    if (Array.isArray(req.body?.available_durations)) {
      const cleanDurations = req.body.available_durations
        .filter((d: unknown): d is string => typeof d === 'string')
        .map((d: string) => d.trim())
        .filter(Boolean);
      durationsJson = JSON.stringify(cleanDurations);
    }

    db.prepare(
      `UPDATE services
       SET name = ?, subcategory = ?, short_description = ?, full_description = ?,
           intention_focus = ?, consultation_format = ?, intent_group = ?, filter_tag = ?,
           available_durations_json = ?, featured = ?, is_active = ?
       WHERE id = ?`
    ).run(
      name,
      subcategory,
      shortDescription,
      fullDescription,
      intentionFocus,
      consultationFormat,
      intentGroup,
      filterTag,
      durationsJson,
      featured,
      isActive,
      id
    );

    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as ServiceRecord;
    res.json({ service: mapServiceRow(updated) });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const existing = db.prepare('SELECT image_url FROM services WHERE id = ?').get(id) as
      | { image_url: string | null }
      | undefined;
    if (existing?.image_url) {
      safeRemoveUpload(existing.image_url);
    }
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  app.post('/api/admin/services/:id/photo', requireAdmin, upload.single('media'), (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      if (req.file) safeRemoveUpload(`/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    if (!req.file || !ALLOWED_IMAGE_MIMES.has(req.file.mimetype)) {
      if (req.file) safeRemoveUpload(`/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'Please upload a valid photograph (JPG, PNG, WebP, or AVIF).' });
      return;
    }
    const existing = db.prepare('SELECT image_url FROM services WHERE id = ?').get(id) as
      | { image_url: string | null }
      | undefined;
    if (!existing) {
      safeRemoveUpload(`/uploads/${req.file.filename}`);
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    if (existing.image_url) {
      safeRemoveUpload(existing.image_url);
    }
    const mediaUrl = `/uploads/${req.file.filename}`;
    db.prepare('UPDATE services SET image_url = ? WHERE id = ?').run(mediaUrl, id);
    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as ServiceRecord;
    res.json({ service: mapServiceRow(updated) });
  });

  app.delete('/api/admin/services/:id/photo', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const existing = db.prepare('SELECT image_url FROM services WHERE id = ?').get(id) as
      | { image_url: string | null }
      | undefined;
    if (existing?.image_url) {
      safeRemoveUpload(existing.image_url);
      db.prepare('UPDATE services SET image_url = NULL WHERE id = ?').run(id);
    }
    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as ServiceRecord;
    res.json({ service: mapServiceRow(updated) });
  });

  // --- ADMIN BOOKING PACKAGES & PRICING ---
  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const bookingType = req.body?.booking_type === 'tarot' ? 'tarot' : 'spell';
    const categorySlug = trimString(req.body?.category_slug, 120) || null;
    const name = trimString(req.body?.name, 160);
    const description = trimString(req.body?.description, 500);
    const durationLabel = trimString(req.body?.duration_label, 60);
    const rawPrice = req.body?.price_inr;
    const priceInr =
      rawPrice === null || rawPrice === '' || rawPrice === undefined
        ? null
        : Number.isFinite(Number(rawPrice)) && Number(rawPrice) >= 0
          ? Math.round(Number(rawPrice))
          : null;

    if (!name) {
      res.status(400).json({ error: 'Package name is required.' });
      return;
    }

    const maxOrder = (
      db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM booking_packages').get() as { m: number }
    ).m;

    const info = db
      .prepare(
        `INSERT INTO booking_packages (booking_type, category_slug, name, description, price_inr, duration_label, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
      )
      .run(bookingType, categorySlug, name, description, priceInr, durationLabel, maxOrder + 1);

    const pkg = db.prepare('SELECT * FROM booking_packages WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ package: pkg });
  });

  app.patch('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid package ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM booking_packages WHERE id = ?').get(id) as
      | BookingPackageRecord
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }

    const bookingType =
      req.body?.booking_type === 'tarot' || req.body?.booking_type === 'spell'
        ? req.body.booking_type
        : existing.booking_type;
    const categorySlug =
      req.body?.category_slug === null
        ? null
        : typeof req.body?.category_slug === 'string'
          ? req.body.category_slug.trim().slice(0, 120) || null
          : existing.category_slug;
    const name = trimString(req.body?.name, 160) || existing.name;
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 500) : existing.description;
    const durationLabel =
      typeof req.body?.duration_label === 'string'
        ? req.body.duration_label.trim().slice(0, 60)
        : existing.duration_label;
    const isActive =
      typeof req.body?.is_active === 'boolean' ? (req.body.is_active ? 1 : 0) : existing.is_active;

    let priceInr = existing.price_inr;
    if ('price_inr' in (req.body || {})) {
      const rawPrice = req.body.price_inr;
      priceInr =
        rawPrice === null || rawPrice === ''
          ? null
          : Number.isFinite(Number(rawPrice)) && Number(rawPrice) >= 0
            ? Math.round(Number(rawPrice))
            : existing.price_inr;
    }

    db.prepare(
      `UPDATE booking_packages
       SET booking_type = ?, category_slug = ?, name = ?, description = ?, price_inr = ?, duration_label = ?, is_active = ?
       WHERE id = ?`
    ).run(bookingType, categorySlug, name, description, priceInr, durationLabel, isActive, id);

    const updated = db.prepare('SELECT * FROM booking_packages WHERE id = ?').get(id);
    res.json({ package: updated });
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid package ID.' });
      return;
    }
    db.prepare('DELETE FROM booking_packages WHERE id = ?').run(id);
    res.json({ ok: true });
  });

  // Error handler for Multer / JSON parsing
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    res.status(400).json({ error: message });
  });

  // Vite dev middleware or production static build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mystiheena server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Mystiheena server:', err);
  process.exit(1);
});
