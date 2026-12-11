// Only these public values may reach the browser. Never serialize process.env.
export function publicPlatformConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    projectId: env.tabenavi_PROJECT_ID ?? "",
    oauthPortalUrl: env.tabenavi_OAUTH_PORTAL_URL ?? "",
    apiUrl: env.tabenavi_API_URL ?? "",
    apiBrowserKey: env.tabenavi_API_BROWSER_KEY ?? "",
  };
}

export function publicPlatformScript(env: NodeJS.ProcessEnv = process.env): string {
  const json = JSON.stringify(publicPlatformConfig(env)).replaceAll("<", "\\u003c");
  return `window.__tabenavi_CONFIG__=${json};`;
}
