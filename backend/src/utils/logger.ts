type LogLevel = "info" | "error";

function write(level: LogLevel, event: string, data: Record<string, unknown> = {}) {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    event,
    ...data,
  });
  if (level === "error") {
    console.error(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (event: string, data?: Record<string, unknown>) => write("info", event, data),
  error: (event: string, data?: Record<string, unknown>) => write("error", event, data),
};