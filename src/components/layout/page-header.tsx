import * as React from "react";

import { cn } from "@/lib/utils";

// ============================================================================
// Types
// ============================================================================

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

// ============================================================================
// Page Header
// ============================================================================

export function PageHeader({
  title,
  description,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b pb-6 md:flex-row md:items-center md:justify-between",
        className,
      )}
      {...props}
    >
      {/* ============================================================================
          Left
      ============================================================================ */}

      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>

        {description && <p className="text-muted-foreground">{description}</p>}
      </div>

      {/* ============================================================================
          Actions
      ============================================================================ */}

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
