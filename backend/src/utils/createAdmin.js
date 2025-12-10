import argon2 from "argon2";
import User from "../models/User.js";
import Role from "../models/Role.js";

const createSuperAdmin = async () => {
  try {
    // ✅ 1. FETCH ROLE FROM ROLE COLLECTION
    let superAdminRole = await Role.findOne({ name: "super-admin" });

    // ✅ 2. AUTO-CREATE ROLE IF NOT EXISTS
    if (!superAdminRole) {
      console.log("⚠️ super-admin role not found. Creating from Role table...");

      superAdminRole = await Role.create({
        name: "super-admin",
        permissions: ["ALL"], // remove if not in schema
      });

      console.log("✅ super-admin role created in DB with ID:", superAdminRole._id.toString());
    }

    // ✅ 3. CHECK SUPER ADMIN BY EMAIL
    const existingByEmail = await User.findOne({
      email: process.env.SUPER_ADMIN_EMAIL,
    });

    if (existingByEmail) {
      console.log("✅ Super Admin already exists");

      // ✅ FORCE-FIX ROLE FROM ROLE TABLE
      if (
        !existingByEmail.roleId ||
        existingByEmail.roleId.toString() !== superAdminRole._id.toString()
      ) {
        existingByEmail.roleId = superAdminRole._id; // ✅ ALWAYS FROM ROLE TABLE
        await existingByEmail.save();
        console.log("✅ Super Admin roleId synced from Role table");
      }

      return;
    }

    // ✅ 4. FALLBACK CHECK BY ROLE ID (FROM ROLE TABLE)
    const existingByRole = await User.findOne({
      roleId: superAdminRole._id,
    });

    if (existingByRole) {
      console.log("✅ Super Admin already exists (matched by Role table ID)");
      return;
    }

    // ✅ 5. HASH PASSWORD USING ARGON2
    const hashedPassword = await argon2.hash(process.env.SUPER_ADMIN_PASSWORD);

    // ✅ 6. CREATE SUPER ADMIN (ROLE ID COMES ONLY FROM ROLE TABLE)
    const adminData = {
      name: process.env.SUPER_ADMIN_NAME,
      email: process.env.SUPER_ADMIN_EMAIL,
      phone: process.env.SUPER_ADMIN_PHONE,
      password: hashedPassword,
      roleId: superAdminRole._id, // ✅ THIS IS FROM ROLE TABLE ONLY
    };

    await User.create(adminData);

    console.log("✅ SUPER ADMIN CREATED SUCCESSFULLY");
    console.log("📧 Email:", adminData.email);
    console.log("🆔 Role ID (from Role table):", superAdminRole._id.toString());
  } catch (error) {
    console.error("❌ Failed to create super admin:", error.message);
  }
};

export default createSuperAdmin;