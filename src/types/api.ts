// Every backend response is wrapped in this envelope. The axios layer unwraps `data`.

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  statusCode: number;
  timestamp: string;
}

// Admin list endpoints (GET /users, GET /appointments) return this shape in `data`.
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// Normalized error thrown by the axios layer so screens can show `message`.
export class ApiError extends Error {
  statusCode: number;
  raw?: unknown;

  constructor(message: string, statusCode = 0, raw?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.raw = raw;
  }
}
