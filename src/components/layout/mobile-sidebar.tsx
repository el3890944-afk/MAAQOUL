"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { LayoutDashboard, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ============================================================================
// Types
// ============================================================================

export interface MobileSidebarItem {
  title: string;
  href: string;
  icon?: React.ElementType;
}

interface MobileSidebarProps {
  items: MobileSidebarItem[];
}

// ============================================================================
// Mobile Sidebar
// ============================================================================

export function MobileSidebar({ items }: MobileSidebarProps) {
  const pathname = usePathname();

  return (
    <Dialog.Root>
      {/* ============================================================================
          Trigger
      ============================================================================ */}

      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </Dialog.Trigger>

      {/* ============================================================================
          Portal
      ============================================================================ */}

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />

        <Dialog.Content className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col border-r bg-background shadow-xl">
          {/* ============================================================================
              Header
          ============================================================================ */}

          <div className="flex h-16 items-center justify-between border-b px-6">
            <Link href="/" className="text-2xl font-bold">
              MAAQOUL
            </Link>

            <Dialog.Close asChild>
              <Button variant="ghost" size="icon">
                <X className="h-5 w-5" />
              </Button>
            </Dialog.Close>
          </div>

          {/* ============================================================================
              Navigation
          ============================================================================ */}

          <nav className="flex-1 space-y-1 p-4">
            {items.map((item) => {
              const Icon = item.icon ?? LayoutDashboard;

              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Dialog.Close asChild key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted",
                    )}
                  >
                    <Icon className="h-5 w-5" />

                    <span>{item.title}</span>
                  </Link>
                </Dialog.Close>
              );
            })}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
