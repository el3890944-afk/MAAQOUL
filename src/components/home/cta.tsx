"use client";

import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";

import { Container } from "@/components/layout";
import { Button } from "@/components/ui";

// ============================================================================
// CTA
// ============================================================================

export function CTA() {
  return (
    <section className="py-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground shadow-2xl">
          {/* ============================================================================
              Background Effects
          ============================================================================ */}

          <div className="absolute -left-20 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

          <div className="absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

          {/* ============================================================================
              Content
          ============================================================================ */}

          <div className="relative mx-auto max-w-3xl">
            <h2 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              ابدأ رحلتك مع MAAQOUL اليوم
            </h2>

            <p className="mt-6 text-lg text-primary-foreground/90">
              سواء كنت تبحث عن حرفي محترف أو ترغب في تقديم خدماتك والوصول إلى
              عملاء جدد، فإن MAAQOUL توفر لك كل ما تحتاجه في مكان واحد.
            </p>

            {/* ============================================================================
                Actions
            ============================================================================ */}

            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/services">
                  <ArrowRight className="mr-2 h-5 w-5" />
                  استكشف الخدمات
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="border-white bg-transparent text-white hover:bg-white hover:text-primary"
                asChild
              >
                <Link href="/register">
                  <Wrench className="mr-2 h-5 w-5" />
                  انضم كحرفي
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
