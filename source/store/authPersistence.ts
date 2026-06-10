import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import type { AuthState } from "./slices/auth";

const AUTH_STORAGE_KEY = "@reats_customer_auth";
const ACCESS_TOKEN_KEY = "customer_access_token";
const REFRESH_TOKEN_KEY = "customer_refresh_token";

interface PersistedAuthState {
  isAuthenticated: boolean;
  userId: AuthState["userId"];
  customer: AuthState["customer"];
  registrationStep: AuthState["registrationStep"];
  authFlow: AuthState["authFlow"];
  lastLoginAt: AuthState["lastLoginAt"];
}

export const persistAuth = async (state: AuthState): Promise<void> => {
  try {
    const snapshot: PersistedAuthState = {
      isAuthenticated: state.isAuthenticated,
      userId: state.userId,
      customer: state.customer,
      registrationStep: state.registrationStep,
      authFlow: state.authFlow,
      lastLoginAt: state.lastLoginAt,
    };

    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(snapshot));

    if (state.accessToken) {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, state.accessToken);
    }
    if (state.refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, state.refreshToken);
    }
  } catch {
    // Persistence is best-effort: a failed write must not crash the app.
  }
};

export const loadPersistedAuth = async (): Promise<Partial<AuthState> | null> => {
  try {
    const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
    const accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);

    if (!stored && !accessToken) {
      return null;
    }

    const snapshot = stored
? (JSON.parse(stored) as PersistedAuthState)
: null;

    return {
      ...(snapshot ?? {}),
      accessToken,
      refreshToken,
      status: snapshot?.isAuthenticated
? "authenticated"
: "idle",
    };
  } catch {
    return null;
  }
};

export const clearPersistedAuth = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  } catch {
    // Ignore cleanup failures.
  }
};
