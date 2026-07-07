// ============================================================================
// Logger
// ============================================================================

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

type ConsoleFn = (...args: unknown[]) => void;

function format(level: LogLevel, message: string): string {
  return `[${new Date().toISOString()}] [${level}] ${message}`;
}

function serialize(data: unknown): unknown {
  if (data instanceof Error) {
    return {
      name: data.name,
      message: data.message,
      stack: data.stack,
    };
  }

  if (typeof data === "object" && data !== null) {
    try {
      return JSON.parse(JSON.stringify(data));
    } catch {
      return data;
    }
  }

  return data;
}

function log(
  level: LogLevel,
  consoleFn: ConsoleFn,
  message: string,
  data?: unknown,
): void {
  if (data !== undefined) {
    consoleFn(format(level, message), serialize(data));
  } else {
    consoleFn(format(level, message));
  }
}

// ============================================================================
// Info
// ============================================================================

export function logInfo(message: string, data?: unknown): void {
  log("INFO", console.log, message, data);
}

// ============================================================================
// Warning
// ============================================================================

export function logWarn(message: string, data?: unknown): void {
  log("WARN", console.warn, message, data);
}

// ============================================================================
// Error
// ============================================================================

export function logError(message: string, error?: unknown): void {
  log("ERROR", console.error, message, error);
}

// ============================================================================
// Debug
// ============================================================================

export function logDebug(message: string, data?: unknown): void {
  if (process.env.NODE_ENV !== "production") {
    log("DEBUG", console.debug, message, data);
  }
}
