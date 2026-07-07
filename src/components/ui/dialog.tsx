"use client";

import * as React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";

import { cn } from "@/lib/utils";

// ============================================================================
// Root
// ============================================================================

const Dialog = AlertDialog.Root;
const DialogTrigger = AlertDialog.Trigger;
const DialogPortal = AlertDialog.Portal;

// ============================================================================
// Overlay
// ============================================================================

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialog.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialog.Overlay
    ref={ref}
    className={cn("fixed inset-0 z-50 bg-black/50 backdrop-blur-sm", className)}
    {...props}
  />
));

DialogOverlay.displayName = AlertDialog.Overlay.displayName;

// ============================================================================
// Content
// ============================================================================

const DialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialog.Content>,
  React.ComponentPropsWithoutRef<typeof AlertDialog.Content>
>(({ className, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />

    <AlertDialog.Content
      ref={ref}
      className={cn(
        "fixed left-1/2 top-1/2 z-50 w-[95%] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-xl",
        className,
      )}
      {...props}
    />
  </DialogPortal>
));

DialogContent.displayName = AlertDialog.Content.displayName;

// ============================================================================
// Header
// ============================================================================

function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-2 text-center sm:text-left",
        className,
      )}
      {...props}
    />
  );
}

// ============================================================================
// Footer
// ============================================================================

function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

// ============================================================================
// Title
// ============================================================================

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialog.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialog.Title>
>(({ className, ...props }, ref) => (
  <AlertDialog.Title
    ref={ref}
    className={cn("text-lg font-semibold", className)}
    {...props}
  />
));

DialogTitle.displayName = AlertDialog.Title.displayName;

// ============================================================================
// Description
// ============================================================================

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialog.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialog.Description>
>(({ className, ...props }, ref) => (
  <AlertDialog.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));

DialogDescription.displayName = AlertDialog.Description.displayName;

// ============================================================================
// Actions
// ============================================================================

const DialogAction = AlertDialog.Action;

const DialogCancel = AlertDialog.Cancel;

// ============================================================================
// Exports
// ============================================================================

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogAction,
  DialogCancel,
};
