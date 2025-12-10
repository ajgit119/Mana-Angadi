/**
 * 🚀 ENTERPRISE VENDOR MODULE – FULL E2E TEST SUITE
 * Requirements:
 * - Only Super Admin can access these routes
 * - owner_user_id must be a valid user
 * - vendor must support full CRUD
 */

// ⭐ MUST BE FIRST to prevent Gmail from running

import { jest } from "@jest/globals";   // ✅ Required for ESM files
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";

import User from "../models/User.js";
import Role from "../models/Role.js";
import Vendor from "../models/vendor.model.js";

import jwt from "jsonwebtoken";

jest.setTimeout(30000);

describe("🚀 ENTERPRISE VENDOR MODULE – FULL E2E", () => {
  let superAdminToken;
  let superAdminUser;
  let customerUser;
  let createdVendorId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST);

    await User.deleteMany({});
    await Role.deleteMany({});
    await Vendor.deleteMany({});

    // ============ CREATE SUPER ADMIN ROLE ============
    const superRole = await Role.create({
      name: "super-admin",
      description: "full access",
    });

    // ============ CREATE NORMAL CUSTOMER ROLE ============
    const customerRole = await Role.create({
      name: "customer",
      description: "normal user",
    });

    // ============ CREATE SUPER ADMIN USER ============
    superAdminUser = await User.create({
      name: "Super Admin",
      email: "admin@test.com",
      phone: "9999999999",
      password: "hashed",
      roleId: superRole._id,
      isActive: true,
    });

    superAdminToken = jwt.sign(
      {
        id: superAdminUser._id,
        role: "super-admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ============ CREATE CUSTOMER USER TO ASSIGN AS OWNER ============
    customerUser = await User.create({
      name: "Test Customer",
      email: "customer@test.com",
      phone: "8888888888",
      password: "hashed",
      roleId: customerRole._id,
      isActive: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // =====================================================================
  // TEST 1: Super Admin Can Create Vendor (201)
  // =====================================================================
  test("super-admin can create vendor successfully", async () => {
    const res = await request(app)
      .post("/api/vendors/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        owner_user_id: customerUser._id.toString(),
        name: "Test Vendor",
        description: "Test description",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.vendor.name).toBe("Test Vendor");

    createdVendorId = res.body.vendor._id;
  });

  // =====================================================================
  // TEST 2: Non-superadmin should NOT create vendor
  // =====================================================================
  test("non-superadmin cannot create vendor (403)", async () => {
    const customerToken = jwt.sign(
      {
        id: customerUser._id,
        role: "customer",
      },
      process.env.JWT_SECRET
    );

    const res = await request(app)
      .post("/api/vendors/create")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        owner_user_id: customerUser._id,
        name: "Blocked Vendor",
      });

    expect(res.statusCode).toBe(403);
  });

  // =====================================================================
  // TEST 3: Get all vendors (super-admin only)
  // =====================================================================
  test("super-admin can get all vendors", async () => {
    const res = await request(app)
      .get("/api/vendors/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.vendors)).toBe(true);
    expect(res.body.total).toBeGreaterThan(0);
  });

  // =====================================================================
  // TEST 4: Unauthenticated user should not access vendor list
  // =====================================================================
  test("unauthenticated user cannot get vendors (401)", async () => {
    const res = await request(app).get("/api/vendors/getall");
    expect(res.statusCode).toBe(401);
  });

  // =====================================================================
  // TEST 5: Get vendor by ID (success)
  // =====================================================================
  test("super-admin can get vendor by id", async () => {
    const res = await request(app)
      .get(`/api/vendors/getby/${createdVendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.vendor._id).toBe(createdVendorId);
  });

  // =====================================================================
  // TEST 6: Invalid vendor id format
  // Q4 = B → Validate invalid ObjectId format BEFORE DB query
  // =====================================================================
  test("invalid vendor ID format → returns 400", async () => {
    const res = await request(app)
      .get("/api/vendors/getby/12345")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Invalid Vendor ID format/i);
  });

  // =====================================================================
  // TEST 7: Vendor ID correct format but not found
  // =====================================================================
  test("vendor not found → returns 404", async () => {
    const res = await request(app)
      .get(`/api/vendors/getby/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toMatch(/Vendor not found/i);
  });

  // =====================================================================
  // TEST 8: Update vendor (success)
  // =====================================================================
  test("super-admin can update vendor", async () => {
    const res = await request(app)
      .put(`/api/vendors/update/${createdVendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Updated Vendor Name" });

    expect(res.statusCode).toBe(200);
    expect(res.body.vendor.name).toBe("Updated Vendor Name");
  });

  // =====================================================================
  // TEST 9: Update vendor invalid id
  // =====================================================================
  test("update vendor fails for invalid ID format", async () => {
    const res = await request(app)
      .put("/api/vendors/update/invalid-id")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Won't Work" });

    expect(res.statusCode).toBe(400);
  });

  // =====================================================================
  // TEST 10: Update vendor not found
  // =====================================================================
  test("update vendor not found", async () => {
    const res = await request(app)
      .put(`/api/vendors/update/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Does not exist" });

    expect(res.statusCode).toBe(404);
  });

  // =====================================================================
  // TEST 11: Delete vendor (success)
  // =====================================================================
  test("super-admin can delete vendor", async () => {
    const res = await request(app)
      .delete(`/api/vendors/delete/${createdVendorId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // =====================================================================
  // TEST 12: Delete vendor with invalid ID
  // =====================================================================
  test("delete vendor fails for invalid ID format", async () => {
    const res = await request(app)
      .delete("/api/vendors/delete/invalid-id")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
  });

  // =====================================================================
  // TEST 13: Delete vendor not found
  // =====================================================================
  test("delete vendor not found", async () => {
    const res = await request(app)
      .delete(`/api/vendors/delete/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
