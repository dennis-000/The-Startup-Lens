// Every API response uses this envelope so frontend and mobile clients can handle
// success, errors, tracing, and pagination the same way across endpoints.
export type ResponseStatus = "success" | "error";

export type ErrorMap = Record<string, string[]>;

export type ApiEnvelope<T> = {
  status: ResponseStatus;
  http_status: number;
  message: string;
  data?: T;
  errors?: ErrorMap;
  code: string;
  request_id: string;
  meta?: Record<string, unknown>;
};

type SuccessInput<T> = {
  httpStatus: number;
  message: string;
  data: T;
  code: string;
  requestId: string;
  meta?: Record<string, unknown>;
};

type ErrorInput = {
  httpStatus: number;
  message: string;
  code: string;
  requestId: string;
  errors: ErrorMap;
  meta?: Record<string, unknown>;
};

export const successEnvelope = <T>(input: SuccessInput<T>): ApiEnvelope<T> => {
  return {
    status: "success",
    http_status: input.httpStatus,
    message: input.message,
    data: input.data,
    code: input.code,
    request_id: input.requestId,
    ...(input.meta ? { meta: input.meta } : {}),
  };
};

export const errorEnvelope = (input: ErrorInput): ApiEnvelope<never> => {
  return {
    status: "error",
    http_status: input.httpStatus,
    message: input.message,
    errors: input.errors,
    code: input.code,
    request_id: input.requestId,
    ...(input.meta ? { meta: input.meta } : {}),
  };
};
