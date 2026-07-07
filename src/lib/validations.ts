import { z } from "zod";

/* ============================================================================
   AUTH
============================================================================ */

export const registerSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(2).max(50),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/),
  email: z.email(),
  phone: z.string().trim().optional(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

/* ============================================================================
   SERVICES
============================================================================ */

export const serviceSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(20).max(5000),
  categoryId: z.string().cuid(),
  cityId: z.string().cuid().optional(),
  price: z.number().positive(),
  priceType: z.enum(["FIXED", "HOURLY", "NEGOTIABLE"]),
  estimatedDuration: z.number().int().positive().optional(),
});

/* ============================================================================
   CATEGORIES
============================================================================ */

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).optional(),
  image: z.string().url().optional().or(z.literal("")),
  icon: z.string().trim().max(100).optional(),
  sortOrder: z.number().int().min(0).default(0),
  parentId: z.string().cuid().optional(),
});

/* ============================================================================
   BOOKINGS
============================================================================ */

export const bookingSchema = z.object({
  serviceId: z.string().cuid(),
  cityId: z.string().cuid().optional(),
  address: z.string().trim().min(5).max(255),
  scheduledDate: z.iso.datetime(),
  notes: z.string().trim().max(1000).optional(),
});

/* ============================================================================
   COUNTRIES
============================================================================ */

export const countrySchema = z.object({
  name: z.string().trim().min(2).max(100),
  code: z.string().trim().length(2).toUpperCase(),
  iso3: z.string().trim().length(3).toUpperCase().optional(),
  phoneCode: z.string().trim().max(10).optional(),
  currency: z.string().trim().max(10).optional(),
  flag: z.string().url().optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).default(0),
});

/* ============================================================================
   CITIES
============================================================================ */

export const citySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "اسم المدينة يجب أن يحتوي على حرفين على الأقل")
    .max(100),
  slug: z.string().trim().min(2).max(120),
  region: z.string().trim().max(100).optional(),
  countryId: z.string().cuid(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

/* ============================================================================
   REVIEWS
============================================================================ */

export const reviewSchema = z.object({
  bookingId: z.string().cuid(),
  rating: z
    .number()
    .int()
    .min(1, "التقييم يجب أن يكون بين 1 و 5")
    .max(5, "التقييم يجب أن يكون بين 1 و 5"),
  comment: z
    .string()
    .trim()
    .min(5, "التعليق قصير جدًا")
    .max(1000, "التعليق طويل جدًا"),
});
/* ============================================================================
   ADMIN USERS
============================================================================ */

export const adminCreateUserSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "الاسم الأول يجب أن يحتوي على حرفين على الأقل")
    .max(100),

  lastName: z
    .string()
    .trim()
    .min(2, "الاسم الأخير يجب أن يحتوي على حرفين على الأقل")
    .max(100),

  email: z.email("البريد الإلكتروني غير صالح").trim().toLowerCase(),

  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    .max(100),

  role: z.enum(["ADMIN", "CUSTOMER", "CRAFTSMAN"]),
});

export const adminUpdateUserSchema = z.object({
  firstName: z.string().trim().min(2).max(100).optional(),

  lastName: z.string().trim().min(2).max(100).optional(),

  email: z.email().trim().toLowerCase().optional(),

  role: z.enum(["ADMIN", "CUSTOMER", "CRAFTSMAN"]).optional(),

  isVerified: z.boolean().optional(),

  isBlocked: z.boolean().optional(),
});

// ============================================================================
// UUID
// ============================================================================

export function isUUID(value: string): boolean {
  return z.uuid().safeParse(value).success;
}

// ============================================================================
// Email
// ============================================================================

export function isEmail(value: string): boolean {
  return z.email().safeParse(value).success;
}

// ============================================================================
// URL
// ============================================================================

export function isURL(value: string): boolean {
  return z.url().safeParse(value).success;
}

// ============================================================================
// Phone
// ============================================================================

export function isPhone(value: string): boolean {
  const phoneRegex = /^[+]?[\d\s\-()]{8,20}$/;

  return phoneRegex.test(value);
}

// ============================================================================
// Slug
// ============================================================================

export function createSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\u0600-\u06FF\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ============================================================================
// Password
// ============================================================================

export function isStrongPassword(password: string): boolean {
  return password.length >= 8;
}

// ============================================================================
// Empty
// ============================================================================

export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

// ============================================================================
// Pagination
// ============================================================================

export function isPositiveNumber(value: unknown): boolean {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
