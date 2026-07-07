"use client";

import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

// ============================================================================
// Header
// ============================================================================

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Container>
        <div className="flex h-16 items-center justify-between">
          {/* ============================================================================
              Logo
          ============================================================================ */}

          <Link href="/" className="text-2xl font-bold tracking-tight">
            MAAQOUL
          </Link>

          {/* ============================================================================
              Navigation
          ============================================================================ */}

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              href="/"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              الرئيسية
            </Link>

            <Link
              href="/services"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              الخدمات
            </Link>

            <Link
              href="/craftsmen"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              الحرفيون
            </Link>

            <Link
              href="/about"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              من نحن
            </Link>

            <Link
              href="/contact"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              تواصل معنا
            </Link>
          </nav>

          {/* ============================================================================
              Actions
          ============================================================================ */}

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">تسجيل الدخول</Button>
            </Link>

            <Link href="/register">
              <Button>إنشاء حساب</Button>
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
}
