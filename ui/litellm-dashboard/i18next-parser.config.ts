import type { UserConfig } from "i18next-parser";

const config: UserConfig = {
  createOldCatalogs: false,
  locales: ["en", "zh-CN"],
  defaultNamespace: "common",
  output: "src/i18n/$LOCALE/$NAMESPACE.json",
  input: ["src/**/*.{ts,tsx}", "!src/**/*.test.*", "!src/**/*.spec.*"],
  sort: true,
  keepRemoved: false,
  verbose: true,
  keySeparator: ".",
};

export default config;
