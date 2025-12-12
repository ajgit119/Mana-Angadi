// src/tests/setupEnv.js

import dotenv from "dotenv";

// Ensure NODE_ENV is always test
process.env.NODE_ENV = "test";

// Load ONLY .env.test
dotenv.config({ path: ".env.test", override: true });

console.log("✔ Loaded .env.test in Jest setup");
