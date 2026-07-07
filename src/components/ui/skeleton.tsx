import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// ============================================================================
// Skeleton Variants
// ============================================================================

const skeletonVariants = cva("animate-pulse rounded-md bg-muted", {
  variants: {
    variant: {
      default: "bg-muted",
      card: "bg-muted/80",
      avatar: "rounded-full bg-muted",
      text: "rounded bg-muted",
    },

    animation: {
      pulse: "animate-pulse",
      none: "",
    },
  },

  defaultVariants: {
    variant: "default",
    animation: "pulse",
  },
});

// ============================================================================
// Skeleton
// ============================================================================

export interface SkeletonProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof skeletonVariants> {}

function Skeleton({ className, variant, animation, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        skeletonVariants({
          variant,
          animation,
        }),
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton, skeletonVariants };
