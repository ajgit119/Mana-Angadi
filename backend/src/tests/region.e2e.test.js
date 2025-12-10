/**
 * 🚀 ENTERPRISE REGION MODULE – FULL E2E TEST SUITE
 */

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../app.js";
import Region from "../models/region.model.js";
import Role from "../models/Role.js";
import User from "../models/User.js";

import argon2 from "argon2";
import jwt from "jsonwebtoken";

let mongo;
let superAdminToken = "";
let customerToken = "";
let superAdminId = "";
let customerId = "";

// Utility to create JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

beforeAll(async () => {
  // Start in-memory MongoDB
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri, { dbName: "testdb" });

  await Region.deleteMany();
  await Role.deleteMany();
  await User.deleteMany();

  // 1️⃣ Create roles
  const superAdminRole = await Role.create({ name: "super-admin" });
  const customerRole = await Role.create({ name: "customer" });

  // 2️⃣ Create Super Admin user
  const hashedAdminPwd = await argon2.hash("adminpass");
  const superAdmin = await User.create({
    name: "Admin",
    email: "admin@test.com",
    phone: "9999999999",
    password: hashedAdminPwd,
    roleId: superAdminRole._id,
    isActive: true,
  });

  superAdminId = superAdmin._id;
  superAdminToken = generateToken(superAdminId);

  // 3️⃣ Create customer user
  const hashedCustomerPwd = await argon2.hash("custpass");
  const customer = await User.create({
    name: "Customer",
    email: "customer@test.com",
    phone: "8888888888",
    password: hashedCustomerPwd,
    roleId: customerRole._id,
    isActive: true,
  });

  customerId = customer._id;
  customerToken = generateToken(customerId);
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

describe("🚀 REGION MODULE – FULL ENTERPRISE E2E", () => {
  let regionId = "";

  // ==================================
  // CREATE REGION
  // ==================================
  
  test("super-admin can create region", async () => {
    const res = await request(app)
      .post("/api/regions/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        name: "Hyderabad",
        code: "HYD",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.region.name).toBe("Hyderabad");

    regionId = res.body.region._id;
  });

  test("non-super-admin cannot create region", async () => {
    const res = await request(app)
      .post("/api/regions/create")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        name: "Bangalore",
        code: "BLR",
      });

    expect(res.statusCode).toBe(403);
  });

  test("creating duplicate region should fail", async () => {
    const res = await request(app)
      .post("/api/regions/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        name: "Hyderabad", // duplicate
        code: "HYD2",
      });

    expect(res.statusCode).toBe(400);
  });

  // ==================================
  // GET ALL REGIONS
  // ==================================
  
  test("super-admin can fetch all regions", async () => {
    const res = await request(app)
      .get("/api/regions/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.regions)).toBe(true);
    expect(res.body.total).toBe(1);
  });

  test("unauthenticated user cannot fetch regions", async () => {
    const res = await request(app).get("/api/regions/getall");

    expect(res.statusCode).toBe(401);
  });

  // ==================================
  // GET REGION BY ID
  // ==================================

  test("super-admin can fetch region by ID", async () => {
    const res = await request(app)
      .get(`/api/regions/getby/${regionId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.region._id).toBe(regionId);
  });

  test("invalid ID returns error", async () => {
    const res = await request(app)
      .get("/api/regions/getby/INVALID_ID")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(500);
  });

  test("region not found returns 404", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/regions/getby/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ==================================
  // UPDATE REGION
  // ==================================

  test("super-admin can update region", async () => {
    const res = await request(app)
      .put(`/api/regions/update/${regionId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Hyderabad Updated" });

    expect(res.statusCode).toBe(200);
    expect(res.body.region.name).toBe("Hyderabad Updated");
  });

  test("update region not found returns 404", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .put(`/api/regions/update/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "NewName" });

    expect(res.statusCode).toBe(404);
  });

  // ==================================
  // DELETE REGION
  // ==================================

  test("super-admin can delete region", async () => {
    const res = await request(app)
      .delete(`/api/regions/delete/${regionId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await Region.findById(regionId);
    expect(check).toBeNull();
  });

  test("delete region not found returns 404", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/regions/delete/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
