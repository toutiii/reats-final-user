import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
  type FetchBaseQueryMeta,
} from "@reduxjs/toolkit/query/react";
import { API_BASE_URL, API_KEY, APP_ORIGIN } from "@/config/env";
import type { RootState } from "../index";
import type { ApiErrorResponse, ApiResponse, RefreshTokenResponse } from "./types";
import { logout, updateTokens } from "../slices/auth";
import { Mutex } from "./mutex";

type BaseQueryResult = Awaited<ReturnType<ReturnType<typeof fetchBaseQuery>>>;

const refreshMutex = new Mutex();

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${API_BASE_URL}/api/v1`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else {
      headers.set("X-Api-Key", API_KEY as string);
      headers.set("App-Origin", APP_ORIGIN);
    }

    return headers;
  },
});

const isTokenError = (result: BaseQueryResult): boolean => {
  if (result.error && "status" in result.error && result.error.status === 401) {
    return true;
  }

  const data = result.data as { success?: boolean; error?: { code?: string } } | undefined;
  return data?.success === false && data.error?.code === "TOKEN_NOT_VALID";
};

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError,
  object,
  FetchBaseQueryMeta
> = async (rawArgs, api, extraOptions) => {
  let args = rawArgs;

  if (typeof args !== "string" && args.body instanceof FormData) {
    const headers = { ...((args.headers as Record<string, string>) ?? {}) };
    delete headers["Content-Type"];
    args = { ...args, headers };
  }

  await refreshMutex.waitForUnlock();

  let result = await rawBaseQuery(args, api, extraOptions);

  if (isTokenError(result)) {
    if (!refreshMutex.isLocked()) {
      const release = await refreshMutex.acquire();

      try {
        const refreshToken = (api.getState() as RootState).auth.refreshToken;

        if (!refreshToken) {
          api.dispatch(logout());
          return result;
        }

        const refreshResult = await rawBaseQuery(
          { url: "/token/refresh/", method: "POST", body: { refresh: refreshToken } },
          api,
          extraOptions,
        );

        const refreshData = refreshResult.data as ApiResponse<RefreshTokenResponse> | undefined;

        if (refreshData?.success) {
          api.dispatch(
            updateTokens({
              accessToken: refreshData.data.access,
              refreshToken: refreshData.data.refresh,
            }),
          );
        } else {
          api.dispatch(logout());
          return result;
        }
      } finally {
        release();
      }

      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      await refreshMutex.waitForUnlock();
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  const data = result.data as { success?: boolean; error?: ApiErrorResponse["error"] } | undefined;

  if (data?.success === false && data.error) {
    return {
      error: {
        status: "CUSTOM_ERROR",
        error: data.error.message,
        data: { success: false, error: data.error } satisfies ApiErrorResponse,
      },
    };
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Auth", "Customer", "Order"],
  endpoints: () => ({}),
});
