// src/tests/user.test.js
import { jest } from "@jest/globals";
import dotenv from "dotenv";
import { connectTestDB, closeTestDB, clearDB } from "./config/db.js";

dotenv.config({ path: ".env.test", override: true });

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import argon2 from "argon2";

import app from "../app.js";
import User from "../models/User.js";
import Role from "../models/Role.js";
import otpStore from "../utils/otpStore.js";
import { Address } from "../models/address.model.js";
import CouponRedemption from "../models/couponRedemption.model.js";
import Favorite from "../models/favorite.model.js";
import Order from "../models/order.model.js";
import OrderStatusHistory from "../models/orderStatusHistory.model.js";
import PaymentMethod from "../models/paymentMethod.model.js";
import Product from "../models/product.model.js";
import Review from "../models/review.model.js";
import Vendor from "../models/vendor.model.js";
import DeliveryPartner from "../models/deliveryPartner.model.js";
import Cart from "../models/cart.model.js";

let customerRole, adminRole, vendorRole, superAdminRole;

let superAdminToken;
let customerToken;
let adminToken;

let customerId;
let adminId;
let vendorId;

describe("🚀 ENTERPRISE USER MODULE – FULL E2E (ONE FILE)", () => {
  beforeAll(async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    // Connect to in-memory test DB
    await connectTestDB();
    await clearDB();
    otpStore.clear();
    // Ensure JWT secret exists only once
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = "testsecret123";
    }
    const JWT_SECRET = process.env.JWT_SECRET;

    // 🌱 Create roles
    customerRole = await Role.create({ name: "customer" });
    adminRole = await Role.create({ name: "admin" });
    vendorRole = await Role.create({ name: "vendor" });
    superAdminRole = await Role.create({ name: "super-admin" });

    // 🌱 Create SUPER ADMIN directly
    const superAdminUser = await User.create({
      name: "Root Super Admin",
      email: "root@test.com",
      phone: "9990000000",
      password: await argon2.hash("rootpass"),
      roleId: superAdminRole._id,
      isActive: true,
    });

    superAdminToken = jwt.sign(
      { id: superAdminUser._id, role: "super-admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 🌱 Create ADMIN directly, then login via API to get real token
    const adminPasswordHash = await argon2.hash("admin123");

    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@test.com",
      phone: "5556667777",
      password: adminPasswordHash,
      roleId: adminRole._id,
      isActive: true,
    });

    adminId = adminUser._id;

    const adminLoginRes = await request(app)
      .post("/api/users/login")
      .send({ email: "admin@test.com", password: "admin123" });

    // If login somehow fails, tests will show it early
    adminToken = adminLoginRes.body.token;

    // 🌱 Create VENDOR directly (no login needed)
    const vendorUser = await User.create({
      name: "Vendor User",
      email: "vendor@test.com",
      phone: "3334445555",
      password: await argon2.hash("vendor123"),
      roleId: vendorRole._id,
      isActive: true,
    });

    vendorId = vendorUser._id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // =====================================================
  // 1) REGISTRATION (CUSTOMER SELF-REGISTER)
  // =====================================================
  test("customer can self-register with profile image (success)", async () => {
    const res = await request(app)
      .post("/api/users/register")
      .field("name", "Customer One")
      .field("email", "customer@test.com")
      .field("phone", "7778889999")
      .field("password", "123456")
      .field("roleId", customerRole._id.toString())
      .attach("profileImage", Buffer.from("fake image content"), "avatar.png");

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.role.toLowerCase()).toBe("customer");

    const user = await User.findOne({ email: "customer@test.com" });
    expect(user).toBeTruthy();
    expect(user.isActive).toBe(false); // inactive until OTP

    customerId = user._id;

    const otpRecord = otpStore.get("customer@test.com");
    expect(otpRecord).toBeTruthy();
  });

  test("registration fails when required fields missing", async () => {
    const res = await request(app).post("/api/users/register").send({
      name: "Bad User",
      email: "bad@test.com",
      phone: "1112223333",
      roleId: customerRole._id.toString(),
      // password is missing
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/All required fields/i);
  });

  test("registration fails when roleId is invalid", async () => {
    const res = await request(app).post("/api/users/register").send({
      name: "Bad Role",
      email: "badrole@test.com",
      phone: "1112224444",
      password: "123456",
      roleId: new mongoose.Types.ObjectId().toString(), // non-existing role
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Invalid roleId/i);
  });

  test("customer cannot self-register as admin (only customers can self-register)", async () => {
    const res = await request(app).post("/api/users/register").send({
      name: "Sneaky Admin",
      email: "sneaky@test.com",
      phone: "1234500000",
      password: "123456",
      roleId: adminRole._id.toString(),
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Only customers can self-register/i);
  });

  test("duplicate email registration fails", async () => {
    const res = await request(app).post("/api/users/register").send({
      name: "Dup Email",
      email: "customer@test.com", // already registered above
      phone: "1111111111",
      password: "123456",
      roleId: customerRole._id.toString(),
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Email already exists/i);
  });

  test("duplicate phone registration fails", async () => {
    const res = await request(app).post("/api/users/register").send({
      name: "Dup Phone",
      email: "newemail@test.com",
      phone: "7778889999", // same as customer
      password: "123456",
      roleId: customerRole._id.toString(),
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Phone already exists/i);
  });

  // =====================================================
  // 2) OTP VERIFICATION
  // =====================================================
  test("customer can verify OTP (success)", async () => {
    const record = otpStore.get("customer@test.com");
    expect(record).toBeTruthy();

    const res = await request(app).post("/api/users/verify-otp").send({
      email: "customer@test.com",
      otp: record.otp,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const user = await User.findById(customerId);
    expect(user.isActive).toBe(true);
  });

  test("verify OTP fails when no record in otpStore", async () => {
    const res = await request(app).post("/api/users/verify-otp").send({
      email: "no-otp@test.com",
      otp: "1234",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/OTP expired/i);
  });

  // For a clean "Invalid OTP" case, register another customer
  test("verify OTP fails with wrong OTP", async () => {
    const email = "wrongotp@test.com";

    const regRes = await request(app).post("/api/users/register").send({
      name: "Wrong OTP User",
      email,
      phone: "9991112222",
      password: "123456",
      roleId: customerRole._id.toString(),
    });

    expect(regRes.statusCode).toBe(201);

    const record = otpStore.get(email);
    expect(record).toBeTruthy();

    const res = await request(app).post("/api/users/verify-otp").send({
      email,
      otp: "0000", // wrong
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Invalid OTP/i);
  });

  // =====================================================
  // 3) LOGIN
  // =====================================================
  test("customer can login successfully", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "customer@test.com",
      password: "123456",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe("string");
    customerToken = res.body.token;
  });

  test("login fails with wrong password", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "customer@test.com",
      password: "wrongpass",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/Invalid email or password/i);
  });

  test("login fails with non-existing email", async () => {
    const res = await request(app).post("/api/users/login").send({
      email: "doesnotexist@test.com",
      password: "123456",
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/Invalid email or password/i);
  });

  test("inactive user cannot login", async () => {
    const resReg = await request(app).post("/api/users/register").send({
      name: "Inactive User",
      email: "inactive@test.com",
      phone: "9998887777",
      password: "123456",
      roleId: customerRole._id.toString(),
    });
    expect(resReg.statusCode).toBe(201);

    const resLogin = await request(app).post("/api/users/login").send({
      email: "inactive@test.com",
      password: "123456",
    });

    expect(resLogin.statusCode).toBe(401);
    expect(resLogin.body.message).toMatch(/inactive/i);
  });

  // =====================================================
  // 4) AUTH / RBAC – getall, etc. (allowOnlySuperAdmin)
  // =====================================================
  test("no token → getall returns 401", async () => {
    const res = await request(app).get("/api/users/getall");
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/token missing/i);
  });

  test("invalid token → getall returns 401", async () => {
    const res = await request(app)
      .get("/api/users/getall")
      .set("Authorization", "Bearer invalidtoken");

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/invalid token|jwt malformed/i);
  });

  test("customer cannot access getall (403)", async () => {
    const res = await request(app)
      .get("/api/users/getall")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/Only Super Admin/i);
  });

  test("admin cannot access getall (403)", async () => {
    const res = await request(app)
      .get("/api/users/getall")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toMatch(/Only Super Admin/i);
  });

  test("super-admin can get all users (200)", async () => {
    const res = await request(app)
      .get("/api/users/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test("super-admin can filter users by role (customer)", async () => {
    const res = await request(app)
      .get(`/api/users/by-role/customer`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBeGreaterThan(0);
  });

  test("super-admin can get user by id", async () => {
    const res = await request(app)
      .get(`/api/users/getby/${customerId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id.toString()).toBe(customerId.toString());
  });

  test("get user by invalid id returns 400", async () => {
    const res = await request(app)
      .get(`/api/users/getby/123`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect([400, 500]).toContain(res.statusCode);
  });

  // =====================================================
  // 5) TOGGLE STATUS – only super-admin
  // =====================================================
  test("admin cannot toggle status", async () => {
    const res = await request(app)
      .patch(`/api/users/toggle-status/${customerId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(403);
  });

  test("super-admin can toggle status", async () => {
    const res = await request(app)
      .patch(`/api/users/toggle-status/${customerId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("toggle status with non-existing user id returns 400", async () => {
    const randomId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .patch(`/api/users/toggle-status/${randomId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/User not found/i);
  });

  // =====================================================
  // 6) UPDATE USER (including image upload)
  // =====================================================
  test("super-admin can update user basic fields", async () => {
    const res = await request(app)
      .put(`/api/users/update/${customerId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Updated Customer" });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Updated Customer");
  });

  test("super-admin can update profile image (upload)", async () => {
    const res = await request(app)
      .put(`/api/users/update/${customerId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .field("name", "Customer With Image")
      .attach("profileImage", Buffer.from("new fake image"), "new-avatar.png");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profileImage).toBeTruthy();
  });

  test("update with invalid file type should fail (status != 200)", async () => {
    const res = await request(app)
      .put(`/api/users/update/${customerId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .attach("profileImage", Buffer.from("not an image"), "file.txt");

    expect(res.statusCode).not.toBe(200);
  });

  test("update non-existing user returns 400", async () => {
    const randomId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/users/update/${randomId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Nobody" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/User not found/i);
  });

  // =====================================================
  // 7) DELETE USER – super-admin only
  // =====================================================
  // test("super-admin can delete vendor user", async () => {
  //   const res = await request(app)
  //     .delete(`/api/users/delete/${vendorId}`)
  //     .set("Authorization",`Bearer ${superAdminToken}`);

  //   expect(res.statusCode).toBe(200);
  //   expect(res.body.success).toBe(true);

  //   const deleted = await User.findById(vendorId);
  //   expect(deleted).toBeNull();
  // });

  // test("delete non-existing user returns 400", async () => {
  //   const randomId = new mongoose.Types.ObjectId().toString();
  //   const res = await request(app)
  //     .delete(`/api/users/delete/${randomId}`)
  //     .set("Authorization", `Bearer ${superAdminToken}`);

  //   expect(res.statusCode).toBe(400);
  //   expect(res.body.message).toMatch(/User not found/i);
  // });

  // =====================================================
  // 7) DELETE USER – depends on reference constraints
  // =====================================================

  test("delete fails when user has ANY references", async () => {
    // Create a fake address referencing vendorId
    await Address.create({
      street: "Test Street",
      houseNo: "123",
      city: "Test City",
      state: "Test State",
      pincode: "123456",
      userId: vendorId, // match your schema field
    });
    const res = await request(app)
      .delete(`/api/users/delete/${vendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Cannot delete user/i);
    expect(res.body.message).toMatch(/addresses/i);
  });

  test("delete fails if vendor profile exists", async () => {
    // Vendor profile is already created in beforeAll (vendorUser)
    const res = await request(app)
      .delete(`/api/users/delete/${vendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    // Should still fail because Vendor.findOne({ user_id }) returns true
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/vendor profile/i);
  });

  test("delete succeeds ONLY after ALL references removed", async () => {
    // Cleanup all references
    await Address.deleteMany({ user_id: vendorId });
    await CouponRedemption.deleteMany({ user_id: vendorId });
    await Favorite.deleteMany({ user_id: vendorId });
    await Order.deleteMany({ user_id: vendorId });
    await OrderStatusHistory.deleteMany({ changed_by_user_id: vendorId });
    await PaymentMethod.deleteMany({ user_id: vendorId });
    await Product.deleteMany({ approved_by: vendorId });
    await Review.deleteMany({ user_id: vendorId });
    await Vendor.deleteMany({ user_id: vendorId });
    await DeliveryPartner.deleteMany({ user_id: vendorId });
    await Cart.deleteMany({ user_id: vendorId });

    const res = await request(app)
      .delete(`/api/users/delete/${vendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const deleted = await User.findById(vendorId);
    expect(deleted).toBeNull();
  });

  test("delete non-existing user returns 400", async () => {
    const randomId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .delete(`/api/users/delete/${randomId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/User not found/i);
  });

  // =====================================================
  // 8) CHANGE PASSWORD
  // =====================================================
  test("change-password fails for too short password", async () => {
    const res = await request(app)
      .put("/api/users/change-password")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        email: "customer@test.com",
        newPassword: "123",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/at least 6 characters/i);
  });

  test("change-password fails for non-registered email", async () => {
    const res = await request(app)
      .put("/api/users/change-password")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        email: "noone@test.com",
        newPassword: "newpass123",
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/User not regitered with this Email/i);
  });

  test("customer can change password successfully", async () => {
    const res = await request(app)
      .put("/api/users/change-password")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        email: "customer@test.com",
        newPassword: "newpass123",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // =====================================================
  // 9) FORGOT PASSWORD
  // =====================================================
  test("forgot-password sends OTP for existing user", async () => {
    const res = await request(app)
      .post("/api/users/forget-password")
      .send({ email: "customer@test.com" });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("forgot-password fails for non-registered email", async () => {
    const res = await request(app)
      .post("/api/users/forget-password")
      .send({ email: "doesnotexist@test.com" });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/User not registered with this Email/i);
  });
});
