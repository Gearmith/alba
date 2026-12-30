import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

/** Resuelve «@/…» igual que tsconfig.json, para probar con `node --test`. */
registerHooks({
  resolve(specifier, context, next) {
    if (!specifier.startsWith("@/")) return next(specifier, context);
    const base = new URL(`../src/${specifier.slice(2)}`, import.meta.url);
    const file = [".ts", ".tsx"].find((end) => existsSync(new URL(base.href + end)));
    return next(base.href + (file ?? ""), context);
  },
});
