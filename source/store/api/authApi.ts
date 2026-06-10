import { baseApi } from "./baseApi";
import type {
  ApiResponse,
  AuthRequest,
  CustomerCreateRequest,
  CustomerCreateResponse,
  OtpAskRequest,
  OtpVerifyRequest,
  RefreshTokenRequest,
  RefreshTokenResponse,
  TokenRequest,
  TokenResponse,
} from "./types";

type EmptyData = Record<string, never>;

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    registerCustomer: builder.mutation<ApiResponse<CustomerCreateResponse>, CustomerCreateRequest>({
      query: (body) => ({
        url: "/customers/",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Customer"],
    }),

    sendAuthOtp: builder.mutation<ApiResponse<EmptyData>, AuthRequest>({
      query: (body) => ({
        url: "/customers/auth/",
        method: "POST",
        body,
      }),
    }),

    verifyOtp: builder.mutation<ApiResponse<EmptyData>, OtpVerifyRequest>({
      query: (body) => ({
        url: "/customers/otp-verify/",
        method: "POST",
        body,
      }),
    }),

    resendOtp: builder.mutation<ApiResponse<EmptyData>, OtpAskRequest>({
      query: (body) => ({
        url: "/customers/otp/ask/",
        method: "POST",
        body,
      }),
    }),

    getToken: builder.mutation<ApiResponse<TokenResponse>, TokenRequest>({
      query: (body) => ({
        url: "/token/",
        method: "POST",
        body,
      }),
    }),

    refreshToken: builder.mutation<ApiResponse<RefreshTokenResponse>, RefreshTokenRequest>({
      query: (body) => ({
        url: "/token/refresh/",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useRegisterCustomerMutation,
  useSendAuthOtpMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useGetTokenMutation,
  useRefreshTokenMutation,
} = authApi;
