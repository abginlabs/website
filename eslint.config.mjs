import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    ".astro/",
    ".review/",
    "**/content-snapshot/",
    "dist/",
    "documents/",
    "package-candidates/",
    "test-results/",
    "playwright-report/",
  ]),
  {
    files: ["**/*.{js,mjs,ts}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["src/**/*.ts", "tests/browser/**/*.ts"],
    languageOptions: { globals: globals.browser },
  },
);
