import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authApi } from "../api/authApi";
import { customerApi } from "../api/customerApi";
import type {
  ApiErrorResponse,
  CustomerCreateResponse,
  CustomerProfileResponse,
} from "../api/types";

export interface Customer {
  id: number;
  firstname: string;
  lastname: string;
  phone: string;
  email: string | null;
  photo: string | null;
  isActivated: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export type AuthStatus =
  | "idle"
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "otp_pending"
  | "otp_verified"
  | "error";

export type AuthFlow = "login" | "register" | null;

export type RegistrationStep = "phone" | "otp" | "complete";

export interface AuthState {
  status: AuthStatus;
  isAuthenticated: boolean;
  authFlow: AuthFlow;
  customer: Customer | null;
  userId: number | null;
  accessToken: string | null;
  refreshToken: string | null;
  otpPhone: string | null;
  otpAttempts: number;
  registrationStep: RegistrationStep;
  error: string | null;
  errorCode: string | null;
  lastLoginAt: number | null;
  isRefreshing: boolean;
  isHydrated: boolean;
}

const initialState: AuthState = {
  status: "idle",
  isAuthenticated: false,
  authFlow: null,
  customer: null,
  userId: null,
  accessToken: null,
  refreshToken: null,
  otpPhone: null,
  otpAttempts: 0,
  registrationStep: "phone",
  error: null,
  errorCode: null,
  lastLoginAt: null,
  isRefreshing: false,
  isHydrated: false,
};

const mapCustomer = (data: CustomerCreateResponse): Customer => ({
  id: data.id,
  firstname: data.firstname,
  lastname: data.lastname,
  phone: data.phone,
  email: data.email,
  photo: null,
  isActivated: data.is_activated,
});

const mapProfile = (data: CustomerProfileResponse, existing: Customer | null): Customer => ({
  id: data.id,
  firstname: data.firstname,
  lastname: data.lastname,
  phone: data.phone,
  email: existing?.email ?? null,
  photo: data.photo,
  isActivated: data.is_activated,
});

const extractApiError = (error: unknown): { message: string; code: string } => {
  const payload = error as { data?: ApiErrorResponse };
  if (payload?.data?.error) {
    return { message: payload.data.error.message, code: payload.data.error.code };
  }
  return { message: "Une erreur inattendue est survenue", code: "UNKNOWN_ERROR" };
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuth: () => initialState,

    setAuthFlow: (state, action: PayloadAction<AuthFlow>) => {
      state.authFlow = action.payload;
    },

    setError: (state, action: PayloadAction<{ message: string; code?: string }>) => {
      state.status = "error";
      state.error = action.payload.message;
      state.errorCode = action.payload.code ?? null;
    },

    clearError: (state) => {
      state.error = null;
      state.errorCode = null;
    },

    updateTokens: (state, action: PayloadAction<AuthTokens>) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.isRefreshing = false;
    },

    logout: () => ({
      ...initialState,
      isHydrated: true,
      status: "unauthenticated" as const,
    }),

    hydrateAuth: (state, action: PayloadAction<Partial<AuthState>>) => ({
      ...state,
      ...action.payload,
      isHydrated: true,
    }),

    setHydrated: (state) => {
      state.isHydrated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.registerCustomer.matchPending, (state) => {
        state.status = "loading";
        state.error = null;
        state.errorCode = null;
        state.authFlow = "register";
      })
      .addMatcher(authApi.endpoints.registerCustomer.matchFulfilled, (state, action) => {
        state.customer = mapCustomer(action.payload.data);
        state.otpPhone = action.payload.data.phone;
        state.otpAttempts = 0;
        state.registrationStep = "otp";
        state.status = "otp_pending";
        state.authFlow = "register";
      })
      .addMatcher(authApi.endpoints.registerCustomer.matchRejected, (state, action) => {
        const { message, code } = extractApiError(action.payload);
        state.status = "error";
        state.error = message;
        state.errorCode = code;
      });

    builder
      .addMatcher(authApi.endpoints.sendAuthOtp.matchPending, (state) => {
        state.status = "loading";
        state.error = null;
        state.errorCode = null;
        state.authFlow = "login";
      })
      .addMatcher(authApi.endpoints.sendAuthOtp.matchFulfilled, (state, action) => {
        state.status = "otp_pending";
        state.otpPhone = action.meta.arg.originalArgs.phone;
        state.otpAttempts = 0;
        state.authFlow = "login";
      })
      .addMatcher(authApi.endpoints.sendAuthOtp.matchRejected, (state, action) => {
        const { message, code } = extractApiError(action.payload);
        state.status = "error";
        state.error = message;
        state.errorCode = code;
      });

    builder
      .addMatcher(authApi.endpoints.verifyOtp.matchPending, (state) => {
        state.error = null;
        state.errorCode = null;
      })
      .addMatcher(authApi.endpoints.verifyOtp.matchFulfilled, (state) => {
        state.status = "otp_verified";
        state.otpAttempts = 0;
        if (state.customer) {
          state.customer.isActivated = true;
        }
      })
      .addMatcher(authApi.endpoints.verifyOtp.matchRejected, (state, action) => {
        state.otpAttempts += 1;
        const { message, code } = extractApiError(action.payload);
        state.error = message;
        state.errorCode = code;
      });

    builder
      .addMatcher(authApi.endpoints.getToken.matchPending, (state) => {
        state.error = null;
        state.errorCode = null;
      })
      .addMatcher(authApi.endpoints.getToken.matchFulfilled, (state, action) => {
        state.accessToken = action.payload.data.token.access;
        state.refreshToken = action.payload.data.token.refresh;
        state.userId = action.payload.data.user_id;
        state.isAuthenticated = true;
        state.status = "authenticated";
        state.registrationStep = "complete";
        state.lastLoginAt = Date.now();
      })
      .addMatcher(authApi.endpoints.getToken.matchRejected, (state, action) => {
        const { message, code } = extractApiError(action.payload);
        state.status = "error";
        state.error = message;
        state.errorCode = code;
      });

    builder
      .addMatcher(authApi.endpoints.refreshToken.matchPending, (state) => {
        state.isRefreshing = true;
      })
      .addMatcher(authApi.endpoints.refreshToken.matchFulfilled, (state, action) => {
        state.isRefreshing = false;
        state.accessToken = action.payload.data.access;
        state.refreshToken = action.payload.data.refresh;
      })
      .addMatcher(authApi.endpoints.refreshToken.matchRejected, () => ({
        ...initialState,
        isHydrated: true,
        status: "unauthenticated" as const,
      }));

    builder
      .addMatcher(authApi.endpoints.resendOtp.matchPending, (state) => {
        state.error = null;
        state.errorCode = null;
      })
      .addMatcher(authApi.endpoints.resendOtp.matchFulfilled, (state) => {
        state.otpAttempts = 0;
      })
      .addMatcher(authApi.endpoints.resendOtp.matchRejected, (state, action) => {
        const { message, code } = extractApiError(action.payload);
        state.error = message;
        state.errorCode = code;
      });

    builder
      .addMatcher(customerApi.endpoints.getCustomerProfile.matchFulfilled, (state, action) => {
        state.customer = mapProfile(action.payload.data, state.customer);
      })
      .addMatcher(customerApi.endpoints.updateCustomerProfile.matchFulfilled, (state, action) => {
        state.customer = mapProfile(action.payload.data, state.customer);
      });
  },
});

export const {
  resetAuth,
  setAuthFlow,
  setError,
  clearError,
  updateTokens,
  logout,
  hydrateAuth,
  setHydrated,
} = authSlice.actions;

export default authSlice.reducer;
