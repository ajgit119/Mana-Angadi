// export default {
//   testEnvironment: "node",
//   transform: {},
//   extensionsToTreatAsEsm: [".js"],
//   moduleNameMapper: {
//     "^(\\.{1,2}/.*)\\.js$": "$1", // Required for ESM imports
//   }
// };

// export default {
//   testEnvironment: "node",
//   forceExit: true,
//   detectOpenHandles: true
// };


// jest.config.js

export default {
  // Runs tests in a pure Node environment (not browser)
  testEnvironment: "node",

  // Since you're using ESM (import/export), Jest must run in vm-modules mode
  transform: {}, // disable babel / ts transform

  // Automatically load test environment variables before tests run
  setupFiles: ["<rootDir>/src/tests/setupEnv.js"],

  // Ensure Jest resolves .js ES modules correctly
  moduleFileExtensions: ["js", "json"],

  // Prevent Jest from running server.js (VERY IMPORTANT)
  modulePathIgnorePatterns: ["<rootDir>/server.js"],

  // Include only test files
  testMatch: ["**/src/tests/**/*.test.js"],
};
