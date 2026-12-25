import { defineConfig } from "vitest/config";
import { abginVersion } from "./scripts/abgin-vite.mjs";
import { readingVersion } from "./scripts/reading-version.mjs";

export default defineConfig({ plugins: [abginVersion(readingVersion())] });
