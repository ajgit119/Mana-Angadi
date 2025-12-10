/**
 * 🚀 ENTERPRISE CART MODULE – FULL E2E TEST SUITE
 */

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import jwt from "jsonwebtoken";
import argon2 from "argon2";

import app from "../app.js";

import Role from "../models/Role.js";
import User from "../models/User.js";
import Vendor from "../models/vendor.model.js";
import VendorOutlet from "../models/vendorOutlet.model.js";
import { Address } from "../models/address.model.js";
import Cart from "../models/cart.model.js";

let mongo;
let userToken = "";
let testUserId = "";
let outletId = "";

// Utility: Generate JWT token
const generateToken = (id, roleName) =>
  jwt.sign({ id, role: roleName }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri, { dbName: "testdb" });

  await Role.deleteMany();
  await User.deleteMany();
  await Vendor.deleteMany();
  await VendorOutlet.deleteMany();
  await Address.deleteMany();
  await Cart.deleteMany();

  // 1️⃣ Create role
  const role = await Role.create({ name: "customer" });

  // 2️⃣ Create test user
  const hashedPwd = await argon2.hash("password123");

  const user = await User.create({
    name: "Test User",
    email: "user@test.com",
    phone: "9999999999",
    password: hashedPwd,
    roleId: role._id,
    isActive: true,
  });

  testUserId = user._id;
  userToken = generateToken(testUserId, "customer");

  // 3️⃣ Create supporting Vendor + Address + VendorOutlet
  const vendor = await Vendor.create({
    name: "Test Vendor",
    phone: "9999999999",
    email: "vendor@test.com",
    owner_user_id: testUserId, // ✅ FIX REQUIRED FIELD
  });

  const address = await Address.create({
    userId: testUserId,
    pincode: "500001",
    state: "TS",
    city: "Hyderabad",
    houseNo: "12",
    street: "Main Road",
    landmark: "Market",
  });

  const outlet = await VendorOutlet.create({
    vendor_id: vendor._id,
    address_id: address._id,
    name: "Outlet 1",
  });

  outletId = outlet._id;
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

describe("🚀 ENTERPRISE CART MODULE – FULL E2E", () => {
  let cartId = "";

  // =============================
  // CREATE CART
  // =============================
  test("should create a cart successfully", async () => {
    const res = await request(app)
      .post("/api/carts/create")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        user_id: testUserId,
        vendor_outlet_id: outletId,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    cartId = res.body.cart._id;
  });

  test("should fail when required fields are missing", async () => {
    const res = await request(app)
      .post("/api/carts/create")
      .set("Authorization", `Bearer ${userToken}`)
      .send({}); // missing all fields

    expect(res.statusCode).toBe(400);
  });

  // =============================
  // GET ALL CARTS
  // =============================
  test("should get all carts successfully", async () => {
    const res = await request(app)
      .get("/api/carts/getall")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
  });

  // =============================
  // GET CART BY ID
  // =============================
  test("should get cart by ID", async () => {
    const res = await request(app)
      .get(`/api/carts/getby/${cartId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.cart._id).toBe(cartId);
  });

  test("should return 400 for invalid cart ID", async () => {
    const res = await request(app)
      .get("/api/carts/getby/123")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(400);
  });

  test("should return 404 when cart not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/carts/getby/${fakeId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // UPDATE CART
  // =============================
  test("should update cart successfully", async () => {
    const res = await request(app)
      .put(`/api/carts/update/${cartId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        vendor_outlet_id: outletId,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("update should return 404 if cart not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .put(`/api/carts/update/${fakeId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({});

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // GET CART BY USER ID
  // =============================
  test("should get cart by user ID", async () => {
    const res = await request(app)
      .get(`/api/carts/user/${testUserId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.cart.user_id._id).toBe(String(testUserId));
  });

  test("should return 404 if user cart not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/carts/user/${fakeId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // DELETE CART
  // =============================
  test("should delete cart successfully", async () => {
    const res = await request(app)
      .delete(`/api/carts/delete/${cartId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(200);
  });

  test("delete should return 404 when not found", async () => {
    const res = await request(app)
      .delete(`/api/carts/delete/${cartId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.statusCode).toBe(404);
  });
});
