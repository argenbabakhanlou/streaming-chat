import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const withNextDefaults = createJestConfig({
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
});

export default async function jestConfig() {
  return {
    ...(await withNextDefaults()),
    // Jest normally leaves node_modules alone, but the AI SDK only ships as ES modules,
    // which Jest can't load until they've been compiled.
    transformIgnorePatterns: [],
  };
}
