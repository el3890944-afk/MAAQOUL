"use client";

import Link from "next/link";
import { ArrowRight, Search, Wrench } from "lucide-react";

import { Container } from "@/components/layout";
import { Button } from "@/components/ui";

// ============================================================================
// Hero
// ============================================================================

export function Hero() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-background to-background" />

      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* ============================================================================
              Left Content
          ============================================================================ */}

          <div className="space-y-8">
            <div className="inline-flex items-center rounded-full border bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              منصة احترافية تربط العملاء بالحرفيين
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
                اعثر على أفضل الحرفيين بكل سهولة مع{" "}
                <span className="text-primary">MAAQOUL</span>
              </h1>

              <p className="max-w-2xl text-lg text-muted-foreground">
                اكتشف آلاف الحرفيين المحترفين، احجز الخدمات، تواصل مباشرة، وقيّم
                التجربة بكل سهولة من خلال منصة واحدة.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/services">
                  <Search className="mr-2 h-5 w-5" />
                  استكشف الخدمات
                </Link>
              </Button>

              <Button variant="outline" size="lg" asChild>
                <Link href="/register">
                  <Wrench className="mr-2 h-5 w-5" />
                  انضم كحرفي
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <div>✔️ آلاف الحرفيين</div>

              <div>✔️ حجز سريع وآمن</div>

              <div>✔️ تقييمات موثوقة</div>
            </div>
          </div>

          {/* ============================================================================
              Right Content
          ============================================================================ */}

          <div className="relative flex items-center justify-center">
            <div className="flex aspect-square w-full max-w-md items-center justify-center rounded-3xl border bg-muted shadow-xl">
              <div className="space-y-4 text-center">
                <Wrench className="mx-auto h-20 w-20 text-primary" />

                <h3 className="text-2xl font-bold">صورة Hero</h3>

                <p className="px-6 text-muted-foreground">
                  سيتم استبدال هذا المكان بصورة أو Illustration احترافية
                  للحرفيين لاحقًا.
                </p>

                <ArrowRight className="mx-auto h-6 w-6 text-primary" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
