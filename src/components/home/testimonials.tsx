"use client";

import { Star } from "lucide-react";

import { Container } from "@/components/layout";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Card,
  CardContent,
} from "@/components/ui";

// ============================================================================
// Testimonials Data
// ============================================================================

const testimonials = [
  {
    id: "1",
    name: "أحمد محمد",
    city: "الرباط",
    rating: 5,
    comment:
      "تجربة رائعة، وجدت حرفيًا محترفًا بسرعة، وكانت الخدمة ممتازة وأنصح الجميع باستخدام المنصة.",
  },
  {
    id: "2",
    name: "سارة علي",
    city: "الدار البيضاء",
    rating: 5,
    comment:
      "المنصة سهلة الاستخدام، والتواصل مع الحرفي كان سريعًا، وتم إنجاز العمل بجودة عالية.",
  },
  {
    id: "3",
    name: "يوسف كريم",
    city: "طنجة",
    rating: 4.8,
    comment:
      "أفضل منصة للحرفيين، الأسعار واضحة والتقييمات تساعد كثيرًا في اختيار الشخص المناسب.",
  },
];

// ============================================================================
// Testimonials
// ============================================================================

export function Testimonials() {
  return (
    <section className="bg-muted/30 py-20">
      <Container>
        {/* ============================================================================
            Header
        ============================================================================ */}

        <div className="mx-auto mb-14 max-w-2xl text-center">
          <Badge variant="secondary">آراء العملاء</Badge>

          <h2 className="mt-4 text-4xl font-bold">ماذا يقول عملاؤنا؟</h2>

          <p className="mt-4 text-muted-foreground">
            نفتخر بثقة عملائنا ونسعى دائمًا لتقديم أفضل تجربة للعثور على الحرفي
            المناسب.
          </p>
        </div>

        {/* ============================================================================
            Testimonials Grid
        ============================================================================ */}

        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((item) => (
            <Card
              key={item.id}
              className="rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <CardContent className="space-y-6 p-6">
                {/* User */}

                <div className="flex items-center gap-4">
                  <Avatar size="lg">
                    <AvatarFallback>{item.name.slice(0, 2)}</AvatarFallback>
                  </Avatar>

                  <div>
                    <h3 className="font-semibold">{item.name}</h3>

                    <p className="text-sm text-muted-foreground">{item.city}</p>
                  </div>
                </div>

                {/* Rating */}

                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />

                  <span className="font-semibold">{item.rating}</span>
                </div>

                {/* Comment */}

                <p className="leading-7 text-muted-foreground">
                  "{item.comment}"
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
