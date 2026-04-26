type LogLevel = "debug" | "info" | "warn" | "error";

type LogPayload = Record<string, unknown> | unknown;

function shouldLog(level: LogLevel) {
  if (process.env.NODE_ENV !== "production") return true;
  return level === "warn" || level === "error";
}

function write(level: LogLevel, event: string, payload?: LogPayload) {
  if (!shouldLog(level)) return;

  const parts: unknown[] = [event];
  if (payload !== undefined) {
    parts.push(payload);
  }

  switch (level) {
    case "debug":
      console.debug(...parts);
      return;
    case "info":
      console.info(...parts);
      return;
    case "warn":
      console.warn(...parts);
      return;
    case "error":
      console.error(...parts);
      return;
  }
}

export const logger = {
  debug(event: string, payload?: LogPayload) {
    write("debug", event, payload);
  },
  info(event: string, payload?: LogPayload) {
    write("info", event, payload);
  },
  warn(event: string, payload?: LogPayload) {
    write("warn", event, payload);
  },
  error(event: string, payload?: LogPayload) {
    write("error", event, payload);
  },
};
