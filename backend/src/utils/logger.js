function format(level, message) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level}] ${message}`;
}

function write(level, message, ...meta) {
  const method =
    level === "ERROR" ? console.error : level === "WARN" ? console.warn : console.log;
  method(format(level, message), ...meta);
}

export const logger = {
  info(message, ...meta) {
    write("INFO", message, ...meta);
  },
  warn(message, ...meta) {
    write("WARN", message, ...meta);
  },
  error(message, ...meta) {
    write("ERROR", message, ...meta);
  },
};

