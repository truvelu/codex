/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",
  extensionsToTreatAsEsm: [".ts"],
  setupFilesAfterEnv: ["<rootDir>/tests/setupCodexHome.ts"],
  moduleNameMapper: {
    "^\\./convexExec$": "<rootDir>/tests/convexExecMock.ts",
    "^(\\.{1,2}/.*)\\.js$": "$1",
    "<rootDir>/src/convexExec.ts": "<rootDir>/tests/convexExecMock.ts",
  },
  testMatch: ["**/tests/**/*.test.ts"],
  testPathIgnorePatterns: [
    "/node_modules/",
    "/tests/run.test.ts",
    "/tests/runStreamed.test.ts",
    "/tests/exec.test.ts",
    "/tests/abort.test.ts",
  ],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true,
        tsconfig: "tsconfig.json",
        diagnostics: {
          ignoreCodes: [1343],
        },
        astTransformers: {
          before: [
            {
              path: "ts-jest-mock-import-meta",
              // Workaround for meta.url not working in jest
              options: { metaObjectReplacement: { url: "file://" + __dirname + "/dist/index.js" } },
            },
          ],
        },
      },
    ],
  },
};
