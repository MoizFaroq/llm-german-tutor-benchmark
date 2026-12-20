// Lets plain Node run the project's TypeScript files directly: Node strips the
// types itself; this hook only adds the ".ts" extension that the app's
// extensionless imports leave out. Used by the npm scripts in package.json.
import { registerHooks } from "node:module";

registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (err) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]s$/.test(specifier)) {
        return nextResolve(`${specifier}.ts`, context);
      }
      throw err;
    }
  },
});
