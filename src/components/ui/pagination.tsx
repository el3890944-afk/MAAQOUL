"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ============================================================================
// Root
// ============================================================================

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

// ============================================================================
// Content
// ============================================================================

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      className={cn("flex flex-row items-center gap-2", className)}
      {...props}
    />
  );
}

// ============================================================================
// Item
// ============================================================================

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li {...props} />;
}

// ============================================================================
// Link
// ============================================================================

interface PaginationLinkProps extends React.ComponentProps<"button"> {
  isActive?: boolean;
}

function PaginationLink({
  className,
  isActive,
  children,
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      type="button"
      variant={isActive ? "default" : "outline"}
      size="icon"
      className={cn("h-9 w-9", className)}
      {...props}
    >
      {children}
    </Button>
  );
}

// ============================================================================
// Previous
// ============================================================================

function PaginationPrevious(props: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" size="icon" {...props}>
      <ChevronLeft className="h-4 w-4" />
    </Button>
  );
}

// ============================================================================
// Next
// ============================================================================

function PaginationNext(props: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" size="icon" {...props}>
      <ChevronRight className="h-4 w-4" />
    </Button>
  );
}

// ============================================================================
// Ellipsis
// ============================================================================

function PaginationEllipsis() {
  return (
    <span className="flex h-9 w-9 items-center justify-center">
      <MoreHorizontal className="h-4 w-4" />
    </span>
  );
}

// ============================================================================
// Exports
// ============================================================================

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
