export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details: Record<string, unknown>;
  };
}

export type ApiErrorCode =
  | "INTERNAL_SERVER_ERROR"
  | "VALIDATION_ERROR"
  | "PHONE_REQUIRED"
  | "PHONE_INVALID_FORMAT"
  | "USER_NOT_FOUND"
  | "USER_ALREADY_EXISTS"
  | "ACCOUNT_NOT_ACTIVATED"
  | "OTP_INVALID"
  | "OTP_SEND_FAILED"
  | "OTP_PROVIDER_ERROR"
  | "OTP_DELIVERY_FAILED"
  | "MISSING_PARAMETERS"
  | "INVALID_DATA"
  | "TOKEN_NOT_VALID";

export interface TokenRequest {
  phone: string;
}

export interface TokenResponse {
  token: {
    access: string;
    refresh: string;
  };
  user_id: number;
}

export interface RefreshTokenRequest {
  refresh: string;
}

export interface RefreshTokenResponse {
  access: string;
  refresh: string;
}

export interface AuthRequest {
  phone: string;
}

export interface OtpVerifyRequest {
  phone: string;
  otp: string;
}

export interface OtpAskRequest {
  phone: string;
}

export interface CustomerCreateRequest {
  firstname: string;
  lastname: string;
  phone: string;
}

export interface CustomerCreateResponse {
  id: number;
  firstname: string;
  lastname: string;
  phone: string;
  email: string | null;
  is_activated: boolean;
}
