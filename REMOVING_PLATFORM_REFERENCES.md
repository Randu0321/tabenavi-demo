# TABENAVI platform-reference cleanup

This version removes third-party branding from visible UI text, removes the remote provider logo reference, and removes the development debug collector. Environment-variable names and internal identifiers have been renamed consistently in source files.

Important: renaming identifiers does not replace the underlying OAuth, AI, storage, map, or notification services. Those integrations still need to be configured for your own services (or replaced) before those features can run independently. After setup, run `npm install`, `npm run check`, and `npm test`.
