import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false, // ❗ NEVER expose password in queries
    },

    // ✅ ROLE REFERENCE
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },

    // ✅ OPTIONAL PROFILE IMAGE (NOT REQUIRED)
    profileImage: {
      type: String, // local path or cloud URL
      required: false,
      default: null,
    },

    // ✅ HIERARCHY TRACKING (WHO CREATED WHOM)
    superAdminId: {
      type: String,

      required: false,
      default: null,
    },

    adminId: {
      type: String,

      required: false,
      default: null,
    },

    // ✅ OTP SYSTEM (LOGIN / PASSWORD RESET)
    otp: {
      type: String,
      default: null,   
    },

    // ✅ LAST LOGIN TRACKING
    lastLoginAt: {
      type: Date,
      required: false,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    isDeleted: {
  type: Boolean,
  default: false,
  index: true,
},

deletedAt: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true, // ✅ adds createdAt & updatedAt
  }
);

const User = mongoose.model("User", userSchema);

export default User;
