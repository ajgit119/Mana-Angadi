/**
 * 🚀 ENTERPRISE ADDRESS MODULE – FULL E2E TEST SUITE (NO AUTH)
 */

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../app.js";
import { Address } from "../models/address.model.js";
import User from "../models/User.js";
import Role from "../models/Role.js";
import argon2 from "argon2";

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri, { dbName: "testdb" });

  await User.deleteMany();
  await Address.deleteMany();
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

describe("🚀 ENTERPRISE ADDRESS MODULE – FULL E2E (NO AUTH)", () => {
  let userId = "";

  beforeEach(async () => {
    await Address.deleteMany();
    await User.deleteMany();

    // Create a role for the user
    const role = await Role.create({ name: "customer" });

    // Create test user with required roleId
    const user = await User.create({
      name: "Test User",
      email: "user@test.com",
      phone: "1234567890",
      password: await argon2.hash("123456"),
      roleId: role._id,
      isActive: true,
    });

    userId = user._id;
  });

  // =============================================
  // CREATE
  // =============================================

  test("should create a new address successfully", async () => {
    const res = await request(app).post("/api/addresses/create").send({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "10-20",
      street: "Main Road",
      addressType: "home",
      isDefault: true,
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.address.city).toBe("Hyd");
  });

  test("should fail when required fields are missing", async () => {
    const res = await request(app).post("/api/addresses/create").send({
      userId,
      pincode: "500001",
      // missing fields
    });

    expect(res.statusCode).toBe(400);
  });

  test("creating default address should unset previous default", async () => {
    await Address.create({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "1",
      street: "Old Street",
      isDefault: true,
    });

    const res = await request(app).post("/api/addresses/create").send({
      userId,
      pincode: "500002",
      state: "TS",
      city: "Hyd",
      houseNo: "2",
      street: "New Street",
      isDefault: true,
    });

    const allAddresses = await Address.find({ userId });

    const oldDefault = allAddresses.find((a) => a.houseNo === "1");
    const newDefault = allAddresses.find((a) => a.houseNo === "2");

    expect(res.statusCode).toBe(201);
    expect(oldDefault.isDefault).toBe(false);
    expect(newDefault.isDefault).toBe(true);
  });

  // =============================================
  // GET BY ID
  // =============================================

  test("should get address by ID", async () => {
    const addr = await Address.create({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "11",
      street: "ABC",
    });

    const res = await request(app).get(`/api/addresses/getby/${addr._id}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.address.houseNo).toBe("11");
  });

  test("should return 404 if address not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app).get(`/api/addresses/getby/${fakeId}`);

    expect(res.statusCode).toBe(404);
  });

  // =============================================
  // GET BY USER ID
  // =============================================

  test("should get all addresses by userId", async () => {
    await Address.create([
      {
        userId,
        pincode: "500001",
        state: "TS",
        city: "Hyd",
        houseNo: "1",
        street: "S1",
      },
      {
        userId,
        pincode: "500002",
        state: "TS",
        city: "Hyd",
        houseNo: "2",
        street: "S2",
      },
    ]);

    const res = await request(app).get(`/api/addresses/getbyuser/${userId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.addresses.length).toBe(2);
  });

  // =============================================
  // UPDATE
  // =============================================

  test("should update an address successfully", async () => {
    const addr = await Address.create({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "11",
      street: "Old St",
    });

    const res = await request(app)
      .put(`/api/addresses/update/${addr._id}`)
      .send({ street: "Updated St" });

    expect(res.statusCode).toBe(200);
    expect(res.body.address.street).toBe("Updated St");
  });

  test("update should return 404 if not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .put(`/api/addresses/update/${fakeId}`)
      .send({ city: "NewCity" });

    expect(res.statusCode).toBe(404);
  });

  test("update: changing default should unset previous default", async () => {
    const addr1 = await Address.create({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "1",
      street: "S1",
      isDefault: true,
    });

    const addr2 = await Address.create({
      userId,
      pincode: "500002",
      state: "TS",
      city: "Hyd",
      houseNo: "2",
      street: "S2",
      isDefault: false,
    });

    const res = await request(app)
      .put(`/api/addresses/update/${addr2._id}`)
      .send({ isDefault: true });

    const updated1 = await Address.findById(addr1._id);
    const updated2 = await Address.findById(addr2._id);

    expect(res.statusCode).toBe(200);
    expect(updated1.isDefault).toBe(false);
    expect(updated2.isDefault).toBe(true);
  });

  // =============================================
  // DELETE
  // =============================================

  test("should delete address successfully", async () => {
    const addr = await Address.create({
      userId,
      pincode: "500001",
      state: "TS",
      city: "Hyd",
      houseNo: "9",
      street: "Delete",
    });

    const res = await request(app).delete(`/api/addresses/delete/${addr._id}`);

    expect(res.statusCode).toBe(200);

    const check = await Address.findById(addr._id);
    expect(check).toBeNull();
  });

  test("delete should return 404 when address not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/addresses/delete/${fakeId}`);

    expect(res.statusCode).toBe(404);
  });
});
