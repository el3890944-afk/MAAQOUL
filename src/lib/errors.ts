// ============================================================================
// Get Error Message
// ============================================================================

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "حدث خطأ غير متوقع";
}

// ============================================================================
// Log Error
// ============================================================================

export function logError(error: unknown): void {
  console.error("========================================");
  console.error("🚨 ERROR");
  console.error(error);
  console.error("========================================");
}
