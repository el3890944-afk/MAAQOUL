"use client";

import Link from "next/link";
import {
  ArrowRight,
  Hammer,
  Paintbrush,
  Wrench,
  Zap,
  Droplets,
  Home,
  Drill,
  Brush,
} from "lucide-react";

import { Container } from "@/components/layout";
import { Card, CardContent } from "@/components/ui";

// ============================================================================
// Categories Data
// ============================================================================

const categories = [
  {
    title: "النجارة",
    icon: Hammer,
    href: "/services/carpentry",
  },
  {
    title: "الكهرباء",
    icon: Zap,
    href: "/services/electricity",
  },
  {
    title: "السباكة",
    icon: Droplets,
    href: "/services/plumbing",
  },
  {
    title: "الطلاء",
    icon: Paintbrush,
    href: "/services/painting",
  },
  {
    title: "البناء",
    icon: Home,
    href: "/services/construction",
  },
  {
    title: "الحدادة",
    icon: Drill,
    href: "/services/welding",
  },
  {
    title: "الصيانة",
    icon: Wrench,
    href: "/services/maintenance",
  },
  {
    title: "التشطيب",
    icon: Brush,
    href: "/services/finishing",
  },
];

// ============================================================================
// Categories
// ============================================================================

export function Categories() {
  return (
    <section className="py-20">
      <Container>
        {/* Header */}

        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold">تصفح حسب الفئة</h2>

          <p className="mt-4 text-muted-foreground">
            اختر الفئة المناسبة وابحث عن أفضل الحرفيين بسهولة.
          </p>
        </div>

        {/* Grid */}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link key={category.title} href={category.href}>
                <Card className="group h-full cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                    <div className="rounded-2xl bg-primary/10 p-4 transition-colors group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-8 w-8" />
                    </div>

                    <h3 className="text-lg font-semibold">{category.title}</h3>

                    <span className="flex items-center gap-2 text-sm text-primary">
                      استكشف
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
