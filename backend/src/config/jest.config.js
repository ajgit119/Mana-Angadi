export default {
  testEnvironment: "node",
  transform: {},
  extensionsToTreatAsEsm: [".js"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1", // Required for ESM imports
  }
};

// export default {
//   testEnvironment: "node",
//   forceExit: true,
//   detectOpenHandles: true
// };
