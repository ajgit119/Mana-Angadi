import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
  {
    // e.g. customer, vendor, employee, admin
    name: {
      type: String,
      enum: ["customer", "vendor", "employee", "admin", "super-admin"],
      required: true,
    },
    description: {
      type: String,
      default: null,
      required: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Role", roleSchema);
