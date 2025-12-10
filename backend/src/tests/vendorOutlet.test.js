/**
 * 🚀 ENTERPRISE VENDOR OUTLET MODULE – FULL E2E TEST SUITE
 * Requirements:
 * - Only Super Admin can access these routes
 * - vendor_id and address_id must be valid
 * - Full CRUD + Get outlets by vendor
 */

import { jest } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";

import User from "../models/User.js";
import Role from "../models/Role.js";
import Vendor from "../models/vendor.model.js";
import { Address } from "../models/address.model.js";
import VendorOutlet from "../models/vendorOutlet.model.js";

import jwt from "jsonwebtoken";

jest.setTimeout(30000);

describe("🚀 ENTERPRISE VENDOR OUTLET MODULE – FULL E2E", () => {
  let superAdminToken;
  let superAdminUser;
  let vendor;
  let address;
  let outletId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST);

    await User.deleteMany({});
    await Role.deleteMany({});
    await Vendor.deleteMany({});
    await Address.deleteMany({});
    await VendorOutlet.deleteMany({});

    // ============ ROLE CREATION ============
    const superRole = await Role.create({ name: "super-admin" });
    const customerRole = await Role.create({ name: "customer" });

    // ============ SUPER ADMIN USER ============
    superAdminUser = await User.create({
      name: "Super Admin",
      email: "outletadmin@test.com",
      phone: "9999999999", // ⭐ REQUIRED
      password: "hashed",
      roleId: superRole._id,
      isActive: true,
    });

    superAdminToken = jwt.sign(
      { id: superAdminUser._id, role: "super-admin" },
      process.env.JWT_SECRET
    );
    // ============ CUSTOMER USER ============
    customerUser = await User.create({
      name: "Customer",
      email: "customer@test.com",
      phone: "8888888888",
      password: "hashed",
      roleId: customerRole._id,
      isActive: true,
    });

    // ============ CREATE VALID VENDOR ============
    vendor = await Vendor.create({
      owner_user_id: superAdminUser._id,
      name: "Main Vendor",
    });

    // ============ ADDRESS FOR OUTLET ============
    address = await Address.create({
      houseNo: "12A",
      street: "123 Market Street",
      city: "Test City",
      state: "TS",
      country: "India",
      pincode: "500001",
      userId: superAdminUser._id, // ⭐ required field
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // =====================================================================
  // TEST 1: CREATE OUTLET SUCCESS
  // =====================================================================
  test("super-admin can create vendor outlet", async () => {
    const res = await request(app)
      .post("/api/vendor-outlets/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        vendor_id: vendor._id.toString(),
        address_id: address._id.toString(),
        name: "Outlet A",
        open_time: "09:00",
        close_time: "18:00",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.outlet.name).toBe("Outlet A");

    outletId = res.body.outlet._id;
  });

  // =====================================================================
  // TEST 2: FAIL CREATE OUTLET (NON-SUPERADMIN)
  // =====================================================================
  test("non-superadmin cannot create outlet (403)", async () => {
    // Create customer token
    const fakeToken = jwt.sign(
      { id: customerUser._id },
      process.env.JWT_SECRET
    );

    const res = await request(app)
      .post("/api/vendor-outlets/create")
      .set("Authorization", `Bearer ${fakeToken}`)
      .send({
        vendor_id: vendor._id,
        address_id: address._id,
        name: "Blocked Outlet",
      });

    expect(res.statusCode).toBe(403);
  });

  // =====================================================================
  // TEST 3: GET ALL OUTLETS SUCCESS
  // =====================================================================
  test("super-admin can get all vendor outlets", async () => {
    const res = await request(app)
      .get("/api/vendor-outlets/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.total).toBeGreaterThan(0);
  });

  // =====================================================================
  // TEST 4: GET BY ID SUCCESS
  // =====================================================================
  test("super-admin can get outlet by ID", async () => {
    const res = await request(app)
      .get(`/api/vendor-outlets/getby/${outletId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.outlet._id).toBe(outletId);
  });

  // =====================================================================
  // TEST 5: INVALID OUTLET ID FORMAT
  // =====================================================================
  test("invalid outlet ID format returns 400", async () => {
    const res = await request(app)
      .get(`/api/vendor-outlets/getby/12345`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Invalid VendorOutlet ID format/i);
  });

  // =====================================================================
  // TEST 6: OUTLET NOT FOUND
  // =====================================================================
  test("outlet not found → 404", async () => {
    const res = await request(app)
      .get(`/api/vendor-outlets/getby/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =====================================================================
  // TEST 7: UPDATE OUTLET SUCCESS
  // =====================================================================
  test("super-admin can update outlet", async () => {
    const res = await request(app)
      .put(`/api/vendor-outlets/update/${outletId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Updated Outlet Name" });

    expect(res.statusCode).toBe(200);
    expect(res.body.outlet.name).toBe("Updated Outlet Name");
  });

  // =====================================================================
  // TEST 8: UPDATE INVALID ID
  // =====================================================================
  test("update outlet fails for invalid ID format", async () => {
    const res = await request(app)
      .put("/api/vendor-outlets/update/invalid-id")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
  });

  // =====================================================================
  // TEST 9: UPDATE OUTLET NOT FOUND
  // =====================================================================
  test("update non-existing outlet returns 404", async () => {
    const res = await request(app)
      .put(`/api/vendor-outlets/update/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "No Outlet" });

    expect(res.statusCode).toBe(404);
  });

  // =====================================================================
  // TEST 10: DELETE OUTLET SUCCESS
  // =====================================================================
  test("super-admin can delete outlet", async () => {
    const res = await request(app)
      .delete(`/api/vendor-outlets/delete/${outletId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // =====================================================================
  // TEST 11: INVALID DELETE ID
  // =====================================================================
  test("delete outlet invalid ID format", async () => {
    const res = await request(app)
      .delete("/api/vendor-outlets/delete/invalid-id")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
  });

  // =====================================================================
  // TEST 12: DELETE NOT FOUND
  // =====================================================================
  test("delete outlet not found", async () => {
    const res = await request(app)
      .delete(`/api/vendor-outlets/delete/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =====================================================================
  // TEST 13: GET OUTLETS BY VENDOR
  // =====================================================================
  test("super-admin can get outlets by vendor", async () => {
    // create one more outlet
    await VendorOutlet.create({
      vendor_id: vendor._id,
      address_id: address._id,
      name: "Vendor Specific Outlet",
    });

    const res = await request(app)
      .get(`/api/vendor-outlets/vendor/${vendor._id}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBeGreaterThan(0);
  });
});
