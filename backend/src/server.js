import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./app.js";
import createSuperAdmin from "./utils/createAdmin.js";

// Load env based on environment
dotenv.config({
  path: process.env.NODE_ENV === "test" ? ".env.test" : ".env",
});

// Select correct DB
const mongoURI =
  process.env.NODE_ENV === "test"
    ? process.env.MONGO_URI_TEST
    : process.env.MONGO_URI;

mongoose
  .connect(mongoURI)
  .then(async () => {
    console.log("ENV:", process.env.NODE_ENV || "production");
    console.log("MongoDB Connected to:", mongoURI);

    // Auto-create super admin
    await createSuperAdmin();

    app.listen(process.env.PORT, () => {
      console.log("Server running on port", process.env.PORT);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed ❌", err.message);
  });
