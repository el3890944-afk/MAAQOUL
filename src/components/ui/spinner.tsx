import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// ============================================================================
// Spinner Variants
// ============================================================================

const spinnerVariants = cva(
  "inline-block animate-spin rounded-full border-current border-solid border-r-transparent",
  {
    variants: {
      size: {
        xs: "h-3 w-3 border-2",
        sm: "h-4 w-4 border-2",
        default: "h-6 w-6 border-[3px]",
        lg: "h-8 w-8 border-4",
        xl: "h-10 w-10 border-4",
      },

      variant: {
        default: "text-primary",
        secondary: "text-secondary",
        white: "text-white",
        success: "text-green-600",
        warning: "text-yellow-500",
        destructive: "text-red-600",
      },
    },

    defaultVariants: {
      size: "default",
      variant: "default",
    },
  },
);

// ============================================================================
// Spinner
// ============================================================================

export interface SpinnerProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {}

function Spinner({ className, size, variant, ...props }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        spinnerVariants({
          size,
          variant,
        }),
        className,
      )}
      {...props}
    />
  );
}

export { Spinner, spinnerVariants };
