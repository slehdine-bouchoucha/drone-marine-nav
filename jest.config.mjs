/** @type {import('jest').Config} */
export default {
  extensionsToTreatAsEsm: [".ts"],
  moduleNameMapper: {
    "^#config/(.*)\\.js$":  "<rootDir>/src/config/$1",
    "^#modules/(.*)\\.js$": "<rootDir>/src/modules/$1",
    "^#shared/(.*)\\.js$":  "<rootDir>/src/shared/$1",
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  preset: "ts-jest/presets/default-esm",
  setupFiles: ["<rootDir>/test/setup.ts"],
  testEnvironment: "node",
  testMatch: ["**/test/**/*.test.ts"],
  transform: {
    "^.+\\.ts$": ["ts-jest", { diagnostics: { ignoreCodes: [151002] }, useESM: true }],
  },
};
