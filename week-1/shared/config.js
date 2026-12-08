import "dotenv/config";

export function requireEnv(name) {
  const value = process.env[name];
  if (!value || !value.trim() || value.trim().startsWith("your_")) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env and set a real value.`
    );
  }
  return value.trim();
}

export function getPort(defaultPort) {
  const port = Number(process.env.PORT || defaultPort);
  return Number.isInteger(port) && port > 0 ? port : defaultPort;
}

export function envFlag(name, defaultValue) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return defaultValue;
  return ["1", "true", "yes", "on"].includes(raw.trim().toLowerCase());
}
