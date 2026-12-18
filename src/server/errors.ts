export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Thrown when required server configuration (e.g. DATABASE_URL) is missing. */
export class ConfigError extends ApiError {
  constructor(message: string) {
    super(503, message);
    this.name = "ConfigError";
  }
}
