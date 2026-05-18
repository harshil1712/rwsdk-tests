import { createDefaultPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultPreset().transform;

/** @type {import("jest").Config} **/
export default {
  projects: [
    {
      // Project for client-side/react tests
      displayName: "client",
      testMatch: ["**/?(*.)+(test).?(c|m)[jt]s?(x)"],
      testPathIgnorePatterns: [
        "/node_modules/",
        "src/app/pages/user/functions.test.ts" // Server-side functions
      ],
      testEnvironment: "jsdom",
      transform: {
        ...tsJestTransformCfg,
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
        "^@generated/(.*)$": "<rootDir>/generated/$1",
        "^cloudflare:workers$": "<rootDir>/__mocks__/cloudflare-workers.ts",
      },
    },
    {
      // Project for server-side tests
      displayName: "server",
      testMatch: ["**/functions.test.ts"],
      testEnvironment: "node",
      transform: {
        ...tsJestTransformCfg,
      },
      moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
        "^@generated/(.*)$": "<rootDir>/generated/$1",
        "^cloudflare:workers$": "<rootDir>/__mocks__/cloudflare-workers.ts",
      },
    }
  ],
};