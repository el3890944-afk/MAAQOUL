"use client";

import Link from "next/link";
import { Bell, Search, Settings } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";

// ============================================================================
// Types
// ============================================================================

export interface TopbarItem {
  title: string;
  href: string;
  icon?: React.ElementType;
}

interface TopbarProps {
  title: string;
  items: TopbarItem[];
  user?: {
    name: string;
    avatar?: string;
  };
}

// ============================================================================
// Topbar
// ============================================================================

export function Topbar({ title, items, user }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
        {/* ============================================================================
            Left
        ============================================================================ */}

        <div className="flex items-center gap-3">
          <MobileSidebar items={items} />

          <h1 className="hidden text-xl font-bold md:block">{title}</h1>
        </div>

        {/* ============================================================================
            Search
        ============================================================================ */}

        <div className="hidden w-full max-w-md lg:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input placeholder="ابحث..." className="pl-10" />
          </div>
        </div>

        {/* ============================================================================
            Actions
        ============================================================================ */}

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>

          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings">
              <Settings className="h-5 w-5" />
            </Link>
          </Button>

          <Link href="/profile" className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={user?.avatar} alt={user?.name} />

              <AvatarFallback>
                {user?.name?.slice(0, 2).toUpperCase() ?? "US"}
              </AvatarFallback>
            </Avatar>

            <div className="hidden text-left lg:block">
              <p className="text-sm font-medium">{user?.name ?? "User"}</p>

              <p className="text-xs text-muted-foreground">عرض الملف الشخصي</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
