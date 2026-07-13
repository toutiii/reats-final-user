const ENV = process.env.ENV;

const resolveBaseUrl = (): string => {
  const production = process.env.EXPO_PUBLIC_PRODUCTION_API_BASE_URL;
  const staging = process.env.EXPO_PUBLIC_STAGING_API_BASE_URL;
  const development = process.env.EXPO_PUBLIC_DEVELOPMENT_API_BASE_URL;
  const localHost = process.env.EXPO_PUBLIC_LOCAL_API_BASE_URL;
  const localPort = process.env.EXPO_PUBLIC_LOCAL_API_PORT;

  if (ENV === "production" && production) {
    return production;
  }
  if (ENV === "staging" && staging) {
    return staging;
  }
  if (development) {
    return development;
  }
  if (localHost) {
    // Only a local http host needs an explicit port; remote https hosts never do.
    const needsPort = Boolean(localPort) && localHost.startsWith("http://");
    return needsPort
? `${localHost}:${localPort}`
: localHost;
  }

  return production ?? staging ?? "";
};

const resolveApiKey = (): string | undefined => {
  if (ENV === "production") {
    return process.env.EXPO_PUBLIC_PRODUCTION_API_KEY;
  }
  if (ENV === "staging") {
    return process.env.EXPO_PUBLIC_STAGING_API_KEY;
  }
  return (
    process.env.EXPO_PUBLIC_DEVELOPMENT_API_KEY ??
    process.env.EXPO_PUBLIC_LOCAL_API_KEY
  );
};

export const API_BASE_URL = resolveBaseUrl();
export const API_KEY = resolveApiKey();
export const APP_ORIGIN = process.env.EXPO_PUBLIC_APP_ORIGIN ?? "customer";
export const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

if (!API_BASE_URL) {
  throw new Error("API base URL is not configured (EXPO_PUBLIC_*_API_BASE_URL).");
}

if (!API_KEY) {
  throw new Error("API key is not configured (EXPO_PUBLIC_*_API_KEY).");
}
