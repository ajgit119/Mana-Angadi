/**
 * 🚀 ENTERPRISE STORE MODULE – FULL E2E TEST SUITE
 */

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import jwt from "jsonwebtoken";
import argon2 from "argon2";

import app from "../app.js";

import User from "../models/User.js";
import Role from "../models/Role.js";
import Region from "../models/region.model.js";
import Store from "../models/store.model.js";

let mongo;
let superAdminToken = "";
let superAdminId = "";
let regionId = "";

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
  await Region.deleteMany();
  await Store.deleteMany();

  // 1️⃣ Create super-admin role
  const superRole = await Role.create({
    name: "super-admin",
    description: "root admin",
  });

  // 2️⃣ Create super-admin user
  const superPwd = await argon2.hash("superadmin");
  const superAdmin = await User.create({
    name: "Super",
    email: "super@test.com",
    phone: "9999999999",
    password: superPwd,
    roleId: superRole._id,
    isActive: true,
  });

  superAdminId = superAdmin._id;
  superAdminToken = generateToken(superAdminId, "super-admin");

  // 3️⃣ Create a region
  const region = await Region.create({
    name: "Telangana",
    code: "TG",
  });

  regionId = region._id;
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

describe("🚀 ENTERPRISE STORE MODULE – FULL E2E", () => {
  let createdStoreId = "";

  const sampleStore = {
    name: "Mega Store",
    type: "Grocery",
    regionId: "", // Added during test
    addressLine1: "Main Road",
    addressLine2: "Near Market",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500001",
    openingTime: "08:00 AM",
    closingTime: "10:00 PM",
  };

  // =============================
  // CREATE STORE
  // =============================
  test("super-admin can create store successfully", async () => {
    sampleStore.regionId = regionId;

    const res = await request(app)
      .post("/api/stores/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send(sampleStore);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.store.name).toBe("Mega Store");

    createdStoreId = res.body.store._id;
  });

  test("creating store fails when required fields missing", async () => {
    const res = await request(app)
      .post("/api/stores/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({}); // Missing required

    expect(res.statusCode).toBe(400);
  });

  // =============================
  // GET ALL STORES
  // =============================
  test("super-admin can get all stores", async () => {
    const res = await request(app)
      .get("/api/stores/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
  });

  // =============================
  // GET STORES BY REGION
  // =============================
  test("super-admin can get stores by region", async () => {
    const res = await request(app)
      .get(`/api/stores/by-region/${regionId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
  });

  test("get stores by region should return 404 when empty", async () => {
    const fakeRegion = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/stores/by-region/${fakeRegion}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // GET STORE BY ID
  // =============================
  test("super-admin can get store by ID", async () => {
    const res = await request(app)
      .get(`/api/stores/getby/${createdStoreId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.store._id).toBe(createdStoreId);
  });

  test("get store by invalid ID returns 404", async () => {
    const res = await request(app)
      .get(`/api/stores/getby/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // UPDATE STORE
  // =============================
  test("super-admin can update store", async () => {
    const res = await request(app)
      .put(`/api/stores/update/${createdStoreId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ city: "Secunderabad" });

    expect(res.statusCode).toBe(200);
    expect(res.body.store.city).toBe("Secunderabad");
  });

  test("update store returns 404 for invalid ID", async () => {
    const res = await request(app)
      .put(`/api/stores/update/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ city: "Updated City" });

    expect(res.statusCode).toBe(404);
  });

  // =============================
  // DELETE STORE
  // =============================
  test("super-admin can delete store", async () => {
    const res = await request(app)
      .delete(`/api/stores/delete/${createdStoreId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("delete store returns 404 for not found", async () => {
    const res = await request(app)
      .delete(`/api/stores/delete/${new mongoose.Types.ObjectId()}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
