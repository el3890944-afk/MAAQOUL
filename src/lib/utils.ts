// ============================================================================
// MAAQOUL - Utility Functions
// src/lib/utils.ts
// ============================================================================

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// ============================================================================
// Merge Tailwind Classes
// ============================================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================================
// Delay
// ============================================================================

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ============================================================================
// Slug Generator
// ============================================================================

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// ============================================================================
// Format Currency
// ============================================================================

export function formatCurrency(amount: number | string): string {
  return new Intl.NumberFormat("fr-MA", {
    style: "currency",
    currency: "MAD",
    minimumFractionDigits: 2,
  }).format(Number(amount));
}

// ============================================================================
// Format Date
// ============================================================================

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("ar-MA", {
    dateStyle: "medium",
  }).format(new Date(date));
}

// ============================================================================
// Format Date & Time
// ============================================================================

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("ar-MA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

// ============================================================================
// Generate Random String
// ============================================================================

export function generateRandomString(length = 32): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

// ============================================================================
// Generate Booking Code
// ============================================================================

export function generateBookingCode(): string {
  return `BK-${Date.now()}`;
}

// ============================================================================
// Capitalize
// ============================================================================

export function capitalize(text: string): string {
  if (!text) return "";

  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ============================================================================
// Truncate Text
// ============================================================================

export function truncate(text: string, length = 120): string {
  if (text.length <= length) {
    return text;
  }

  return `${text.slice(0, length)}...`;
}

// ============================================================================
// Percentage
// ============================================================================

export function percentage(value: number, total: number): number {
  if (total === 0) return 0;

  return Math.round((value / total) * 100);
}

// ============================================================================
// Number Formatter
// ============================================================================

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

// ============================================================================
// Is Empty
// ============================================================================

export function isEmpty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

// ============================================================================
// Remove Empty Keys
// ============================================================================

export function removeEmpty<T extends Record<string, unknown>>(
  obj: T,
): Partial<T> {
  const result: Partial<T> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && value !== "") {
      result[key as keyof T] = value as T[keyof T];
    }
  }

  return result;
}
