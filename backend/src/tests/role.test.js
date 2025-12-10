/**
 * 🚀 ENTERPRISE ROLE MODULE – FULL E2E TEST SUITE
 */

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import app from "../app.js";
import Role from "../models/Role.js";
import User from "../models/User.js";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

let mongo;
let superAdminToken = "";
let superAdminId = "";

// Utility: Create JWT
const generateToken = (id, roleName) => {
  return jwt.sign({ id, role: roleName }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri, { dbName: "testdb" });

  await Role.deleteMany();
  await User.deleteMany();

  // 1️⃣ Create super-admin role
  const superAdminRole = await Role.create({
    name: "super-admin",
    description: "Root admin",
  });

  // 2️⃣ Create super-admin user
  const hashedPwd = await argon2.hash("superpassword");

  const superAdmin = await User.create({
    name: "SuperAdmin",
    email: "superadmin@test.com",
    phone: "9999999999",
    password: hashedPwd,
    roleId: superAdminRole._id,
    isActive: true,
  });

  superAdminId = superAdmin._id;
  superAdminToken = generateToken(superAdminId, "super-admin");
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

describe("🚀 ENTERPRISE ROLE MODULE – FULL E2E", () => {
  let createdRoleId = "";

  // ============================
  // CREATE ROLE
  // ============================

  test("super-admin can create role successfully", async () => {
    const res = await request(app)
      .post("/api/roles/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({
        name: "vendor",
        description: "Vendor role",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.role.name).toBe("vendor");

    createdRoleId = res.body.role._id;
  });

  test("creating role fails for missing fields", async () => {
    const res = await request(app)
      .post("/api/roles/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({}); // missing name

    expect(res.statusCode).toBe(400);
  });

  test("non-superadmin cannot create role", async () => {
    // Create a fake CUSTOMER user (no login needed)
    const customerRole = await Role.create({ name: "customer" });
    const customer = await User.create({
      name: "cust",
      email: "cust@test.com",
      phone: "8888888888",
      password: await argon2.hash("123456"),
      roleId: customerRole._id,
      isActive: true,
    });

    const customerToken = generateToken(customer._id, "customer");

    const res = await request(app)
      .post("/api/roles/create")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ name: "employee" });

    expect(res.statusCode).toBe(403);
  });

  // ============================
  // GET ALL ROLES
  // ============================

  test("super-admin can get all roles", async () => {
    const res = await request(app)
      .get("/api/roles/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.roles)).toBe(true);
  });

  test("unauthenticated user cannot get roles", async () => {
    const res = await request(app).get("/api/roles/getall");
    expect(res.statusCode).toBe(401);
  });

  // ============================
  // GET ROLE BY ID
  // ============================

  test("super-admin can get role by ID (success)", async () => {
    const res = await request(app)
      .get(`/api/roles/getby/${createdRoleId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.role._id).toBe(createdRoleId);
  });

  test("get role by invalid ID returns error", async () => {
    const res = await request(app)
      .get(`/api/roles/getby/123`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(500);
  });

  test("get role by ID not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .get(`/api/roles/getby/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });

  // ============================
  // UPDATE ROLE
  // ============================

  test("super-admin can update role", async () => {
    const res = await request(app)
      .put(`/api/roles/update/${createdRoleId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ description: "Updated vendor role" });

    expect(res.statusCode).toBe(200);
    expect(res.body.role.description).toBe("Updated vendor role");
  });

  test("update role not found", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .put(`/api/roles/update/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ description: "zzz" });

    expect(res.statusCode).toBe(404);
  });

  // ============================
  // DELETE ROLE
  // ============================

  test("super-admin can delete role", async () => {
    const res = await request(app)
      .delete(`/api/roles/delete/${createdRoleId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("delete role not found returns 404", async () => {
    const fakeId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .delete(`/api/roles/delete/${fakeId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(404);
  });
});
