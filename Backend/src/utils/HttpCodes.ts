export const httpStatusCodes = {
  //success codes
  OK: 200,
  CREATED: 201,
  DELETED: 204,

  //client errors

  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,

  //server errors
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVILABLE: 503,
} as const;

export type HttpStatusCodes =
  (typeof httpStatusCodes)[keyof typeof httpStatusCodes];
