# TABENAVI npm install fix

Removed `@builder.io/vite-plugin-jsx-loc` because version 0.1.1 declares peer support for Vite 4/5 while this project uses Vite 7. The plugin is only for JSX location/debug instrumentation and is not required to build/run the app's core UI.

## Install
1. Extract this ZIP into a new folder.
2. Open that folder in VS Code.
3. Run `npm install`.
4. If an old lockfile is present and npm still reports the same dependency tree, close the terminal and run `Remove-Item node_modules -Recurse -Force` (if it exists), then `Remove-Item package-lock.json -Force` (if it exists), then `npm install`.

This resolves the specific Vite/plugin peer dependency conflict. It does not by itself verify database credentials or the app's other runtime configuration.
