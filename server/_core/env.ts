// Platform values are read at use time. See the Webdev service/authentication skills.
/**
 * TABENAVI environment configuration.
 *
 * Place this file at: server/_core/env.ts
 *
 * Important: this file reads configuration values; it cannot create the
 * managed TABENAVI OAuth credentials. OAuth login requires real values in
 * the root .env file supplied by the managed project administrator.
 */
const readEnv = (key: string): string => (process.env[key] ?? "").trim();

export const ENV = {
  // A stable local app ID lets local email/password sessions work without the managed OAuth service.
  appId: readEnv("tabenavi_PROJECT_ID") || "tabenavi-local",
  oAuthPortalUrl: readEnv("tabenavi_OAUTH_PORTAL_URL"),
  oAuthServerUrl: readEnv("tabenavi_OAUTH_API_URL"),
  // Local-only fallback. Production must provide a long random secret in .env.
  cookieSecret: readEnv("tabenavi_JWT_SECRET") || (process.env.NODE_ENV === "development" ? "tabenavi-local-development-secret-change-before-deploy-2026" : ""),
  ownerOpenId: readEnv("tabenavi_OWNER_OPEN_ID"),
  // Legacy Forge-compatible server provider settings used by optional integrations.
  forgeApiUrl: readEnv("FORGE_API_URL") || readEnv("tabenavi_API_URL"),
  forgeApiKey: readEnv("FORGE_API_KEY") || readEnv("tabenavi_API_KEY"),

  // Optional AI-provider settings used by local development, if configured.
  apiUrl: readEnv("tabenavi_API_URL"),
  apiKey: readEnv("tabenavi_API_KEY"),
  openAIBaseUrl: readEnv("OPENAI_BASE_URL") || "https://api.openai.com/v1",
  openAIKey: readEnv("OPENAI_API_KEY"),
};

if (!ENV.oAuthServerUrl) {
  console.warn(
    "[OAuth] tabenavi_OAUTH_API_URL is empty. OAuth login will not work until the real managed OAuth API URL is configured in the root .env file."
  );
}
