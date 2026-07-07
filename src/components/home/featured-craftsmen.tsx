"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";

import { Container } from "@/components/layout";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
} from "@/components/ui";

// ============================================================================
// Demo Data
// ============================================================================

const craftsmen = [
  {
    id: "1",
    name: "محمد أمين",
    profession: "نجار محترف",
    city: "الرباط",
    rating: 4.9,
  },
  {
    id: "2",
    name: "يوسف علي",
    profession: "كهربائي",
    city: "الدار البيضاء",
    rating: 4.8,
  },
  {
    id: "3",
    name: "سعيد كريم",
    profession: "سباك",
    city: "طنجة",
    rating: 4.7,
  },
];

// ============================================================================
// Featured Craftsmen
// ============================================================================

export function FeaturedCraftsmen() {
  return (
    <section className="py-20">
      <Container>
        {/* ============================================================================
            Header
        ============================================================================ */}

        <div className="mb-12 flex items-end justify-between">
          <div>
            <h2 className="text-4xl font-bold">أفضل الحرفيين</h2>

            <p className="mt-3 text-muted-foreground">
              اختر من بين أفضل الحرفيين أصحاب التقييمات العالية.
            </p>
          </div>

          <Button variant="ghost" asChild className="hidden md:flex">
            <Link href="/craftsmen">
              عرض الجميع
              <ArrowRight className="ms-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* ============================================================================
            Grid
        ============================================================================ */}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {craftsmen.map((craftsman) => (
            <Card
              key={craftsman.id}
              className="overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <Avatar size="lg">
                    <AvatarFallback>
                      {craftsman.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h3 className="font-semibold">{craftsman.name}</h3>

                    <p className="text-sm text-muted-foreground">
                      {craftsman.profession}
                    </p>
                  </div>

                  <Badge variant="success">متاح</Badge>
                </div>

                <div className="mt-6 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-primary" />

                    {craftsman.city}
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />

                    {craftsman.rating}
                  </div>
                </div>

                <Button className="mt-6 w-full" asChild>
                  <Link href={`/craftsmen/${craftsman.id}`}>
                    عرض الملف الشخصي
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ============================================================================
            Mobile Button
        ============================================================================ */}

        <div className="mt-10 flex justify-center md:hidden">
          <Button variant="outline" asChild>
            <Link href="/craftsmen">عرض جميع الحرفيين</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
