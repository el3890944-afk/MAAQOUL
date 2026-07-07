import Link from "next/link";

import { Container } from "@/components/layout/container";

// ============================================================================
// Footer
// ============================================================================

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <Container>
        <div className="flex flex-col gap-8 py-10 md:flex-row md:justify-between">
          {/* ============================================================================
              Brand
          ============================================================================ */}

          <div className="max-w-sm space-y-3">
            <h2 className="text-2xl font-bold">MAAQOUL</h2>

            <p className="text-sm text-muted-foreground">
              منصة تربط العملاء بالحرفيين بسهولة واحترافية، لتوفير أفضل الخدمات
              بأعلى جودة.
            </p>
          </div>

          {/* ============================================================================
              Navigation
          ============================================================================ */}

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div className="space-y-3">
              <h3 className="font-semibold">المنصة</h3>

              <div className="flex flex-col gap-2 text-sm">
                <Link href="/" className="hover:text-primary">
                  الرئيسية
                </Link>

                <Link href="/services" className="hover:text-primary">
                  الخدمات
                </Link>

                <Link href="/craftsmen" className="hover:text-primary">
                  الحرفيون
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">الشركة</h3>

              <div className="flex flex-col gap-2 text-sm">
                <Link href="/about" className="hover:text-primary">
                  من نحن
                </Link>

                <Link href="/contact" className="hover:text-primary">
                  تواصل معنا
                </Link>

                <Link href="/privacy" className="hover:text-primary">
                  سياسة الخصوصية
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold">الدعم</h3>

              <div className="flex flex-col gap-2 text-sm">
                <Link href="/help" className="hover:text-primary">
                  مركز المساعدة
                </Link>

                <Link href="/faq" className="hover:text-primary">
                  الأسئلة الشائعة
                </Link>

                <Link href="/terms" className="hover:text-primary">
                  الشروط والأحكام
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================================
            Bottom
        ============================================================================ */}

        <div className="border-t py-6 text-center text-sm text-muted-foreground">
          © {year} MAAQOUL. جميع الحقوق محفوظة.
        </div>
      </Container>
    </footer>
  );
}
