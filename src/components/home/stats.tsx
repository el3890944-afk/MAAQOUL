"use client";

import { BriefcaseBusiness, CalendarCheck, Star, Users } from "lucide-react";

import { Container } from "@/components/layout";
import { Card, CardContent } from "@/components/ui";

// ============================================================================
// Stats Data
// ============================================================================

const stats = [
  {
    title: "حرفي محترف",
    value: "2,500+",
    icon: Users,
  },
  {
    title: "خدمة متوفرة",
    value: "120+",
    icon: BriefcaseBusiness,
  },
  {
    title: "حجز ناجح",
    value: "18,000+",
    icon: CalendarCheck,
  },
  {
    title: "متوسط التقييم",
    value: "4.9",
    icon: Star,
  },
];

// ============================================================================
// Stats
// ============================================================================

export function Stats() {
  return (
    <section className="py-20">
      <Container>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card
                key={stat.title}
                className="transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <CardContent className="flex flex-col items-center gap-5 p-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>

                  <div>
                    <h3 className="text-4xl font-extrabold">{stat.value}</h3>

                    <p className="mt-2 text-muted-foreground">{stat.title}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
