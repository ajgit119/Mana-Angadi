import User from "../models/User.js";
import Vendor from "../models/vendor.model.js";
import VendorOutlet from "../models/vendorOutlet.model.js";
import Cart from "../models/cart.model.js";
import CartItem from "../models/cartItem.model.js";
import {Address} from "../models/address.model.js";
import Order from "../models/order.model.js";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import * as fs from "fs";
import path from "path";
import Role from "../models/Role.js";
import {
  sendOTPEmail,
  sendForgetPasswordEmail,
} from "../utils/sendOtpEmail.js";
import otpStore from "../utils/otpStore.js";
import { AppError } from "../utils/AppError.js";
import { getUserDependencies } from "../utils/userDependencies.js";

// Generate 4-digit OTP
const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

export const registerUserService = async (data, creator = null) => {
  const { name, email, phone, password, roleId, profileImage } = data;

  // 1. Validate
  if (!name || !email || !phone || !password || !roleId) {
    throw new Error("All required fields including roleId must be provided");
  }

  // 2. Find role
  const roleDoc = await Role.findById(roleId);
  if (!roleDoc) throw new Error("Invalid roleId");

  const roleName = roleDoc.name.toLowerCase().trim();

  // 3. Determine who is creating the user
  const creatorRole = creator?.roleId?.name?.toLowerCase() || null;

  /*
      SELF REGISTRATION (NO CREATOR)
      - Public users can ONLY register as customer
  */
  if (!creatorRole) {
    if (roleName !== "customer") {
      throw new Error("Only customers can self-register");
    }
  }

  /*
      CREATOR EXISTS → ROLE-BASED PERMISSIONS
  */

  // If not super-admin → LIMIT role creation
  if (creatorRole !== "super-admin") {
    // admin, employee, vendor cannot create elevated roles
    if (["admin", "employee", "vendor"].includes(roleName)) {
      throw new Error(
        "Only Super Admin can create admin, employee, or vendor users"
      );
    }
  }

  // A customer should never create any account
  if (creatorRole === "customer") {
    throw new Error("Customers cannot create user accounts");
  }

  // 4. Check duplicate email/phone
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    if (existingUser.email === email) throw new Error("Email already exists");
    if (existingUser.phone === phone) throw new Error("Phone already exists");
  }

  // 5. Hash password
  const hashedPassword = await argon2.hash(password);

  let otp = null;
  let isVerified = true;
  let isActive = true;

  // 6. Customer registration → generate OTP
  if (roleName === "customer") {
    otp = generateOTP();
    isActive = false;

    otpStore.set(email, {
      otp,
      expiresAt: Date.now() + 2 * 60 * 1000,
    });

    if (process.env.NODE_ENV !== "test") {
      setTimeout(() => otpStore.delete(email), 2 * 60 * 1000);
    }
  }

  // 7. Save user
  const newUser = await User.create({
    name,
    email,
    phone,
    password: hashedPassword,
    profileImage: profileImage || null,
    roleId: roleDoc._id,
    otp,
    isVerified,
    isActive,
  });

  // 8. Send OTP (only customers)
  if (otp) {
    await sendOTPEmail(newUser.email, otp);
  }

  return {
    success: true,
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: roleDoc.name,
      profileImage: newUser.profileImage,
    },
    role: roleDoc.name,
    message:
      roleName === "customer"
        ? "OTP sent to your email. Please verify your account."
        : "User registered successfully",
  };
};

export const verifyOtpService = async (email, enteredOtp) => {
  const record = otpStore.get(email);

  if (!record) {
    return { success: false, message: "OTP expired. Request a new one." };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    return { success: false, message: "OTP expired. Request again." };
  }

  if (record.otp !== enteredOtp) {
    return { success: false, message: "Invalid OTP" };
  }

  otpStore.delete(email);

  await User.findOneAndUpdate({ email }, { isActive: true });

  return {
    success: true,
    message: "OTP verified successfully",
  };
};

export const toggleUserStatusService = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new Error("User not found");

  user.isActive = !user.isActive;
  await user.save();

  return user;
};

export const loginUserService = async ({ email, password }) => {
  if (!email || !password) throw new Error("Email and password are required");

  const user = await User.findOne({ email, isDeleted: false })
    .select("+password")
    .populate("roleId", "name");

  if (!user) throw new Error("Invalid email or password");
  if (!user.isActive) throw new Error("Your account is inactive");

  const isMatch = await argon2.verify(user.password, password);
  if (!isMatch) throw new Error("Invalid email or password");

  const token = jwt.sign(
    { id: user._id, role: user.roleId.name },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  user.lastLoginAt = new Date();
  await user.save();

  return { user, token };
};

// ✅ GET ALL USERS (ADMIN)
export const getAllUsersService = async () => {
  // ✅ Find super-admin role
  const superAdminRole = await Role.findOne({ name: "super-admin" });

  // ✅ If role not found, return all users safely
  if (!superAdminRole) {
    return User.find().select("-password");
  }

  // ✅ Exclude super-admin users
  return User.find({ roleId: { $ne: superAdminRole._id }, isDeleted: false })
    .select("-password")
    .populate("roleId", "name");
};

// ✅ GET USER BY ID (ADMIN)
export const getUserByIdService = async (id) => {
  return User.findById({ _id: id, isDeleted: false }).select("-password");
};

// ✅ GET USERS BY ROLE NAME (e.g. "admin", "vendor", "customer")
export const getUsersByRoleService = async (roleName) => {
  // 1️⃣ Find role document
  const role = await Role.findOne({ name: roleName.toLowerCase() });

  if (!role) {
    throw new Error("Invalid role name");
  }

  // 2️⃣ Find users with this roleId
  const users = await User.find({
    roleId: role._id,
  })
    .select("-password")
    .populate("roleId", "name");

  return users;
};

// ✅ UPDATE USER (ADMIN / SELF)

export const updateUserService = async (id, data, newImagePath = null) => {
  delete data.password;

  const user = await User.findById(id);
  if (!user) throw new Error("User not found");

  if (newImagePath) {
    if (user.profileImage) {
      const oldPath = path.join(process.cwd(), user.profileImage);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    user.profileImage = newImagePath;
  }

  Object.assign(user, data);
  await user.save();

  return user;
};

// ✅ BLOCK USER (ADMIN)
// export const blockUserService = async (id) => {
//   return User.findByIdAndUpdate(
//     id,
//     { isBlocked: true },
//     { new: true }
//   ).select("-password");
// };

// ✅ UNBLOCK USER (ADMIN)
// export const unblockUserService = async (id) => {
//   return User.findByIdAndUpdate(
//     id,
//     { isBlocked: false },
//     { new: true }
//   ).select("-password");
// };

// export const deleteUserService = async (id) => {

//   const user = await User.findById(id);
//   if (!user) throw new Error("User not found");

//   // ---------------------------------------------
//   // 🔥 CHECK ALL REFERENCES WHERE USER IS USED
//   // ---------------------------------------------

//   const checks = [];

//   const addrCount = await Address.countDocuments({ user_id: id });
//   if (addrCount > 0) checks.push(`addresses (${addrCount})`);

//   const couponCount = await CouponRedemption.countDocuments({ user_id: id });
//   if (couponCount > 0) checks.push(`coupon redemptions (${couponCount})`);

//   const favCount = await Favorite.countDocuments({ user_id: id });
//   if (favCount > 0) checks.push(`favorites (${favCount})`);

//   const orderCount = await Order.countDocuments({ user_id: id });
//   if (orderCount > 0) checks.push(`orders (${orderCount})`);

//   const historyCount = await OrderStatusHistory.countDocuments({ changed_by_user_id: id });
//   if (historyCount > 0) checks.push(`order status history (${historyCount})`);

//   const paymentCount = await PaymentMethod.countDocuments({ user_id: id });
//   if (paymentCount > 0) checks.push(`payment methods (${paymentCount})`);

//   const productCount = await Product.countDocuments({ approved_by: id });
//   if (productCount > 0) checks.push(`products approved (${productCount})`);

//   const reviewCount = await Review.countDocuments({ user_id: id });
//   if (reviewCount > 0) checks.push(`reviews (${reviewCount})`);

//   const vendor = await Vendor.findOne({ user_id: id });
//   if (vendor) checks.push(`vendor profile`);

//   const dp = await DeliveryPartner.findOne({ user_id: id });
//   if (dp) checks.push(`delivery partner profile`);

//   const cartCount = await Cart.countDocuments({ user_id: id });
//   if (cartCount > 0) checks.push(`carts (${cartCount})`);

//   // ---------------------------------------------
//   // ❌ If user is referenced anywhere → BLOCK DELETE
//   // ---------------------------------------------
//   if (checks.length > 0) {
//     throw new Error(
//       `Cannot delete user — referenced in: ${checks.join(", ")}`
//     );
//   }

//   // ---------------------------------------------
//   // 🧹 Delete profile image if exists
//   // ---------------------------------------------
//   if (user.profileImage) {
//     const imgPath = path.join(process.cwd(), user.profileImage);
//     if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
//   }

//   // ---------------------------------------------
//   // 🗑️ Delete the user
//   // ---------------------------------------------
//   await user.deleteOne();

//   return user;
// };

// export const deleteUserService = async (id, options = {}) => {
//   const { hard = false } = options;

//   const user = await User.findById(id);
//   if (!user) throw new Error("User not found");

//   // ---------------------------------------------
//   // 🟡 SOFT DELETE (DEFAULT)
//   // ---------------------------------------------
//   if (!hard) {
//   if (user.isDeleted) {
//     throw new Error("User already deleted");
//   }

//   user.isDeleted = true;
//   user.deletedAt = new Date();
//   user.isActive = false;

//   await user.save();
//   return { mode: "soft", user };
// }

//   // ---------------------------------------------
//   // 🔴 HARD DELETE (SUPER ADMIN ONLY)
//   // ---------------------------------------------
//   const checks = [];

//   const addrCount = await Address.countDocuments({ user_id: id });
//   if (addrCount > 0) checks.push(`addresses (${addrCount})`);

//   const orderCount = await Order.countDocuments({ user_id: id });
//   if (orderCount > 0) checks.push(`orders (${orderCount})`);

//   const cartCount = await Cart.countDocuments({ user_id: id });
//   if (cartCount > 0) checks.push(`carts (${cartCount})`);

//   const vendor = await Vendor.findOne({ owner_user_id: id });
//   if (vendor) checks.push(`vendor profile`);

//   const outletCount = await VendorOutlet.countDocuments({ vendor_id: id });
//   if (outletCount > 0) checks.push(`vendor outlets (${outletCount})`);

//   console.log("🧨 HARD DELETE BLOCKERS:", checks); // 👈 ADD THIS
//   // 🚫 Block hard delete if references exist
//   if (checks.length > 0) {
//     throw new Error(
//       `Hard delete blocked — referenced in: ${checks.join(", ")}`
//     );
//   }

//   // 🧹 Remove profile image
//   if (user.profileImage) {
//     const imgPath = path.join(process.cwd(), user.profileImage);
//     if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
//   }

//   await User.deleteOne({ _id: id });

//   return { mode: "hard" };
// };

// export const deleteUserService = async (id, options = {}) => {
//   const hard = options?.hard === true;

//   const user = await User.findById(id);
//   if (!user) throw new Error("User not found");

//   // 🟡 SOFT DELETE
//   if (!hard) {
//     if (user.isDeleted) throw new Error("User already deleted");

//     user.isDeleted = true;
//     user.deletedAt = new Date();
//     user.isActive = false;

//     await user.save();
//     return {
//       mode: "soft",
//       warning: null,
//     };
//   }

//   // 🔴 HARD DELETE (SUPER ADMIN)
//   const deps = await getUserDependencies(id);

//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     // -------- WARNINGS (LOG / RESPONSE)
//     const warning =
//       Object.keys(deps).length > 0
//         ? `Hard delete will remove: ${Object.entries(deps)
//             .map(([k, v]) => `${k} (${v})`)
//             .join(", ")}`
//         : null;

//     // -------- CASCADE DELETE (ORDER MATTERS)

//     await CartItem.deleteMany({}, { session });
//     await Cart.deleteMany({}, { session });
//     await Order.deleteMany({ user_id: id }, { session });

//     const vendor = await Vendor.findOne({ owner_user_id: id }).session(session);
//     if (vendor) {
//       const outletIds = await VendorOutlet.find(
//         { vendor_id: vendor._id },
//         { _id: 1 }
//       ).session(session);

//       await Order.deleteMany(
//         { vendor_outlet_id: { $in: outletIds.map(o => o._id) } },
//         { session }
//       );

//       await VendorOutlet.deleteMany({ vendor_id: vendor._id }, { session });
//       await Product.deleteMany({ vendor_id: vendor._id }, { session });
//       await Vendor.deleteOne({ _id: vendor._id }, { session });
//     }

//     await Address.deleteMany({ user_id: id }, { session });
//     await User.deleteOne({ _id: id }, { session });

//     await session.commitTransaction();
//     session.endSession();

//     return {
//       mode: "hard",
//       warning,
//     };
//   } catch (err) {
//     await session.abortTransaction();
//     session.endSession();
//     throw err;
//   }
// };

// export const deleteUserService = async (userId, { hard = false }) => {
//   // 🔍 Find user EVEN if soft-deleted
//   const user = await User.findById(userId);

//   if (!user) {
//     throw new Error("User not found");
//   }

//   // ======================
//   // SOFT DELETE
//   // ======================
//   if (!hard) {
//     if (user.isDeleted) {
//       // idempotent soft delete
//       return { mode: "soft" };
//     }

//     user.isDeleted = true;
//     user.isActive = false;
//     await user.save();

//     return { mode: "soft" };
//   }

//   // ======================
//   // HARD DELETE
//   // ======================

//   // 🔥 Cleanup references (even if user was already soft-deleted)
//   const warnings = [];

//   if (await Vendor.exists({ owner_user_id: userId })) {
//     await Vendor.deleteMany({ owner_user_id: userId });
//     warnings.push("vendor");
//   }

//   if (await VendorOutlet.exists({})) {
//     await VendorOutlet.deleteMany({
//       vendor_id: { $in: await Vendor.find({ owner_user_id: userId }).distinct("_id") },
//     });
//     warnings.push("vendor outlets");
//   }

//   if (await Cart.exists({ user_id: userId })) {
//     const carts = await Cart.find({ user_id: userId });
//     const cartIds = carts.map(c => c._id);

//     await CartItem.deleteMany({ cart_id: { $in: cartIds } });
//     await carts.deleteMany({ user_id: userId });
//     warnings.push("cart");
//   }

//   if (await Address.exists({ userId: userId })) {
//     await Address.deleteMany({ userId: userId });
//     warnings.push("address");
//   }

//   // 🧹 Finally delete user
//   await User.deleteOne({ _id: userId });

//   return {
//     mode: "hard",
//     warning:
//       warnings.length > 0
//         ? `Deleted related data: ${warnings.join(", ")}`
//         : undefined,
//   };
// };

// export const deleteUserService = async (userId, { hard = false }) => {
//   const user = await User.findById(userId);
//   if (!user) throw new Error("User not found");

//   // ----------------------
//   // SOFT DELETE
//   // ----------------------
//   if (!hard) {
//     if (!user.isDeleted) {
//       user.isDeleted = true;
//       user.isActive = false;
//       await user.save();
//     }
//     return { mode: "soft" };
//   }

//   // ----------------------
//   // HARD DELETE
//   // ----------------------
//   const warnings = [];

  
// // 1️⃣ Get vendor IDs FIRST
// const vendorIds = await Vendor.find({ owner_user_id: userId }).distinct("_id");

// if (vendorIds.length > 0) {
//   // 2️⃣ Delete vendor outlets
//   await VendorOutlet.deleteMany({ vendor_id: { $in: vendorIds } });
//   warnings.push("vendor outlets");

//   // 3️⃣ Delete vendors
//   await Vendor.deleteMany({ _id: { $in: vendorIds } });
//   warnings.push("vendor");
// }

//   // 2️⃣ Cart → CartItems
//   const cartIds = await Cart.find({ user_id: userId }).distinct("_id");

//   if (cartIds.length) {
//     await CartItem.deleteMany({ cart_id: { $in: cartIds } });
//     await Cart.deleteMany({ _id: { $in: cartIds } });
//     warnings.push("cart");
//   }

//   // 3️⃣ Address
//   if (await Address.exists({ userId })) {
//     await Address.deleteMany({ userId });
//     warnings.push("address");
//   }

//   // 4️⃣ User
//   await User.deleteOne({ _id: userId });

//   return {
//     mode: "hard",
//     warning: warnings.length
//       ? `Deleted related data: ${warnings.join(", ")}`
//       : undefined,
//   };
// };

export const deleteUserService = async (userId, { hard = false }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 400);
  }

  // --------------------
  // SOFT DELETE
  // --------------------
  if (!hard) {
    if (user.isDeleted) {
      return { mode: "soft" };
    }

    user.isDeleted = true;
    user.isActive = false;
    await user.save();

    return { mode: "soft" };
  }

  // --------------------
  // HARD DELETE
  // --------------------
  const warnings = [];

  // Vendors
  const vendorIds = await Vendor.find({ owner_user_id: userId }).distinct("_id");
  if (vendorIds.length) {
    await VendorOutlet.deleteMany({ vendor_id: { $in: vendorIds } });
    await Vendor.deleteMany({ owner_user_id: userId });
    warnings.push("vendor");
  }

  // Carts
  const cartIds = await Cart.find({ user_id: userId }).distinct("_id");
  if (cartIds.length) {
    await CartItem.deleteMany({ cart_id: { $in: cartIds } });
    await Cart.deleteMany({ user_id: userId });
    warnings.push("cart");
  }

  // Orders
  if (await Order.exists({ user_id: userId })) {
    await Order.deleteMany({ user_id: userId });
    warnings.push("order");
  }

  // Addresses
  if (await Address.exists({ userId })) {
    await Address.deleteMany({ userId });
    warnings.push("address");
  }

  // Final user delete
  await User.deleteOne({ _id: userId });

  return {
    mode: "hard",
    warning:
      warnings.length > 0
        ? `Deleted related data: ${warnings.join(", ")}`
        : undefined,
  };
};

// ✅ CHANGE PASSWORD
export const changePasswordService = async (email, newPassword) => {
  try {
    // 1. Find user
    const user = await User.findOne({ email });
    if (!user) throw new Error("User not regitered with this Email");

    // 2. Hash the new password
    const hashedPassword = await argon2.hash(newPassword);

    // 3. Update securely
    user.password = hashedPassword;
    await user.save();

    return { success: true, message: "Password updated successfully" };
  } catch (error) {
    throw new Error("Error updating password: " + error.message);
  }
};
export const forgetPasswordService = async ({ email }) => {
  try {
    // 1. Find user
    const user = await User.findOne({ email });
    if (!user) throw new Error("User not registered with this Email");
    // 2. Generate OTP
    const otp = generateOTP();
    // 3. Store OTP in user document
    user.otp = otp;
    // OTP EXPIRY LOGIC
    user.otpExpiresAt = Date.now() + 1 * 60 * 1000; // 1 minutes from now
    // 4. Save user
    const result = await user.save();
    if (result) {
      await sendForgetPasswordEmail(email, otp);
    }
    return { success: true, message: "OTP sent to your email" };
  } catch (error) {
    throw new Error("Error sending OTP: " + error.message);
  }
};
