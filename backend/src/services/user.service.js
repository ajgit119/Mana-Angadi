import User from "../models/User.js";
import jwt from "jsonwebtoken";
import argon2 from "argon2";
import fs from "fs";
import path from "path";
import Role from "../models/Role.js";
import { sendOTPEmail,sendForgetPasswordEmail } from "../utils/sendOtpEmail.js";
import otpStore from "../utils/otpStore.js";

// Generate 4-digit OTP
const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

// export const registerUserService = async (data) => {
//   const { name, email, phone, password, roleId, profileImage } = data;

//   // 1. Validate
//   if (!name || !email || !phone || !password || !roleId) {
//     throw new Error("All required fields including roleId must be provided");
//   }

//   // 2. Find role
//   const roleDoc = await Role.findById(roleId);
//   if (!roleDoc) throw new Error("Invalid roleId");

//   const roleName = roleDoc.name.toLowerCase().trim();

//   if (["admin", "employee", "super-admin", "vendor"].includes(roleName)) {
//     throw new Error("Admin & Employee cannot self-register");
//   }

//   // 3. Check duplicate
//   const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
//   if (existingUser) {
//     if (existingUser.email === email) throw new Error("Email already exists");
//     if (existingUser.phone === phone) throw new Error("Phone already exists");
//   }

//   // 4. Hash password
//   const hashedPassword = await argon2.hash(password);

//   let otp = null;
//   let isVerified = true;
//   let isActive = true;

//   // 5. Customer user → generate OTP
//   if (roleName === "customer") {
//     otp = generateOTP();
//     isActive = false;

//     // ✔ Store OTP in shared memory store
//     otpStore.set(email, {
//       otp,
//       expiresAt: Date.now() + 2 * 60 * 1000, // 2 min expiry
//     });

//     // Auto-delete
//     setTimeout(() => otpStore.delete(email), 2 * 60 * 1000);
//   }

//   // 6. Save user
//   const newUser = await User.create({
//     name,
//     email,
//     phone,
//     password: hashedPassword,
//     profileImage: profileImage || null,
//     roleId: roleDoc._id,
//     otp,
//     isVerified,
//     isActive,
//   });

//   // 7. Send OTP
//   if (otp) {
//     await sendOTPEmail(newUser.email, otp);
//   }

//   return {
//     success: true,
//     user: {
//       id: newUser._id,
//       name: newUser.name,
//       email: newUser.email,
//       phone: newUser.phone,
//       role: roleDoc.name,
//       profileImage: newUser.profileImage,
//     },
//     role: roleDoc.name,
//     message:
//       roleName === "customer"
//         ? "OTP sent to your email. Please verify your account."
//         : "User registered successfully",
//   };
// };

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
      throw new Error("Only Super Admin can create admin, employee, or vendor users");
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

  const user = await User.findOne({ email })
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
  return User.find({
    roleId: { $ne: superAdminRole._id },
  })
    .select("-password")
    .populate("roleId", "name");
};

// ✅ GET USER BY ID (ADMIN)
export const getUserByIdService = async (id) => {
  return User.findById(id).select("-password");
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

// ✅ DELETE USER (ADMIN – HARD DELETE, USE WITH CARE)
// export const deleteUserService = async (id) => {
//   const user = await User.findById(id);
//   if (!user) {
//     throw new Error("User not found");
//   }

//   // ✅ Delete profile image if exists
//   if (user.profileImage) {
//     const imagePath = path.join(process.cwd(), user.profileImage);

//     if (fs.existsSync(imagePath)) {
//       fs.unlinkSync(imagePath); // ✅ remove image from disk
//     }
//   }

//   await user.deleteOne();
//   return true;
// };
export const deleteUserService = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new Error("User not found");

  if (user.profileImage) {
    const imgPath = path.join(process.cwd(), user.profileImage);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  await user.deleteOne();
  return user;
};

// ✅ CHANGE PASSWORD 
export const changePasswordService = async (email, newPassword) => {
  try{// 1. Find user
  const user = await User.findOne({email});
  if (!user) throw new Error("User not regitered with this Email");

  // 2. Hash the new password
  const hashedPassword = await argon2.hash(newPassword);

  // 3. Update securely
  user.password = hashedPassword;
  await user.save();

  return { success: true, message: "Password updated successfully" };
  }catch(error){
    throw new Error("Error updating password: " + error.message);
  } 
};
export const forgetPasswordService = async ({email})=> {
  try{
    // 1. Find user
  const user = await User.findOne({email});
  if (!user) throw new Error("User not registered with this Email");  
  // 2. Generate OTP
  const otp = generateOTP();
  // 3. Store OTP in user document
    user.otp = otp; 
  // OTP EXPIRY LOGIC 
  user.otpExpiresAt = Date.now() + 1 * 60 * 1000; // 1 minutes from now
  // 4. Save user
    const result = await user.save();
    if(result){
      await sendForgetPasswordEmail(email,otp);
  }
  return{ success:true,message:"OTP sent to your email"}
  }catch(error){
    throw new Error("Error sending OTP: " + error.message);
  } 
};