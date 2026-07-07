"use client";

import { Search, UserCheck, CalendarCheck } from "lucide-react";

import { Container } from "@/components/layout";
import { Card, CardContent } from "@/components/ui";

// ============================================================================
// Steps
// ============================================================================

const steps = [
  {
    id: 1,
    title: "ابحث عن الخدمة",
    description:
      "اختر الخدمة التي تحتاجها من بين مئات الخدمات المتوفرة على المنصة.",
    icon: Search,
  },
  {
    id: 2,
    title: "اختر الحرفي المناسب",
    description:
      "قارن بين الحرفيين حسب التقييمات والخبرة والموقع واختر الأنسب لك.",
    icon: UserCheck,
  },
  {
    id: 3,
    title: "احجز وتواصل",
    description:
      "أرسل طلب الحجز وتواصل مباشرة مع الحرفي لإنجاز الخدمة بسرعة وأمان.",
    icon: CalendarCheck,
  },
];

// ============================================================================
// How It Works
// ============================================================================

export function HowItWorks() {
  return (
    <section className="py-20 bg-muted/30">
      <Container>
        {/* ============================================================================
            Header
        ============================================================================ */}

        <div className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-4xl font-bold">كيف تعمل منصة MAAQOUL؟</h2>

          <p className="mt-4 text-muted-foreground">
            احصل على الخدمة التي تحتاجها في ثلاث خطوات بسيطة.
          </p>
        </div>

        {/* ============================================================================
            Steps
        ============================================================================ */}

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <Card
                key={step.id}
                className="relative rounded-2xl border transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <CardContent className="flex flex-col items-center p-8 text-center">
                  {/* Step Number */}

                  <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                    {step.id}
                  </div>

                  {/* Icon */}

                  <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                    <Icon className="h-10 w-10 text-primary" />
                  </div>

                  {/* Title */}

                  <h3 className="mb-3 text-xl font-semibold">{step.title}</h3>

                  {/* Description */}

                  <p className="text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
