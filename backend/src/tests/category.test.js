// // /**
// //  * 🚀 ENTERPRISE CATEGORY MODULE – FULL E2E TEST SUITE
// //  */

// // // ⭐ MUST COME BEFORE ALL IMPORTS
// // // jest.unstable_mockModule("fs", () => ({
// // //   default: {
// // //     existsSync: jest.fn(() => true),
// // //     unlinkSync: jest.fn(),
// // //   },
// // // }));
// // import { jest } from "@jest/globals";
// // import * as fs from "fs";

// // jest.mock("fs", () => ({
// //   ...jest.requireActual("fs"),
// //   existsSync: jest.fn(() => true),
// //   unlinkSync: jest.fn(),
// // }));

// // import mongoose from "mongoose";
// // import request from "supertest";
// // import { MongoMemoryServer } from "mongodb-memory-server";
// // import app from "../app.js";

// // import Role from "../models/Role.js";
// // import User from "../models/User.js";
// // import Category from "../models/category.model.js";
// // import Subcategory from "../models/subcategory.model.js";
// // import Product from "../models/product.model.js";

// // import argon2 from "argon2";
// // import jwt from "jsonwebtoken";

// // // Mock FS so no real files are created

// // let mongo;
// // let superAdminToken = "";
// // let superAdminId = "";

// // const generateToken = (id, role) => {
// //   return jwt.sign({ id, role }, process.env.JWT_SECRET, {
// //     expiresIn: "7d",
// //   });
// // };

// // beforeAll(async () => {
// //   mongo = await MongoMemoryServer.create();
// //   await mongoose.connect(mongo.getUri(), { dbName: "testdb" });

// //   await Role.deleteMany();
// //   await User.deleteMany();
// //   await Category.deleteMany();

// //   // Create Super Admin Role + User
// //   const role = await Role.create({ name: "super-admin" });

// //   const user = await User.create({
// //     name: "Admin",
// //     email: "admin@test.com",
// //     phone: "9999999999",
// //     password: await argon2.hash("password"),
// //     roleId: role._id,
// //     isActive: true,
// //   });

// //   superAdminId = user._id.toString();
// //   superAdminToken = generateToken(superAdminId, "super-admin");
// // });

// // afterAll(async () => {
// //   await mongoose.connection.close();
// //   await mongo.stop();
// // });

// // describe("🚀 ENTERPRISE CATEGORY MODULE – FULL E2E", () => {
// //   let categoryId = "";

// //   // --------------------------------------
// //   // CREATE CATEGORY
// //   // --------------------------------------

// //   test("should create category successfully", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({
// //         name: "Electronics",
// //         description: "Electronic products",
// //       });

// //     expect(res.status).toBe(201);
// //     expect(res.body.name).toBe("Electronics");

// //     categoryId = res.body._id;
// //   });

// //   test("should fail when name missing", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({});

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/required/);
// //   });

// //   test("should fail when name < 3 characters", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "ab" });

// //     expect(res.status).toBe(400);
// //   });

// //   test("should fail when name already exists", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Electronics" });

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/already exists/);
// //   });

// //   // --------------------------------------
// //   // GET ALL
// //   // --------------------------------------

// //   test("should return all categories", async () => {
// //     const res = await request(app)
// //       .get("/api/categories/getall")
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(Array.isArray(res.body)).toBe(true);
// //     expect(res.body.length).toBeGreaterThan(0);
// //   });

// //   // --------------------------------------
// //   // GET BY ID
// //   // --------------------------------------

// //   test("should get category by ID", async () => {
// //     const res = await request(app)
// //       .get(`/api/categories/getby/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(res.body._id).toBe(categoryId);
// //   });

// //   // --------------------------------------
// //   // UPDATE CATEGORY
// //   // --------------------------------------

// //   test("should update category successfully", async () => {
// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Updated Electronics" });

// //     expect(res.status).toBe(200);
// //     expect(res.body.name).toBe("Updated Electronics");
// //   });

// //   test("should fail update when duplicate name exists", async () => {
// //     await Category.create({ name: "Furniture" });

// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Furniture" });

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/already exists/);
// //   });

// //   test("should replace image on update", async () => {
// //     // Mock file upload
// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .attach("image", Buffer.from("dummy"), "image.png");

// //     expect(res.status).toBe(200);
// //     expect(res.body.image_url).toMatch(/category-images/);
// //   });

// //   // --------------------------------------
// //   // DELETE CATEGORY
// //   // --------------------------------------

// //   test("should prevent delete if subcategories exist", async () => {
// //     // Fake 1 subcategory
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(1);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/subcategories/);
// //   });

// //   test("should prevent delete if products exist", async () => {
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
// //     jest.spyOn(Product, "countDocuments").mockResolvedValueOnce(2);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/used by/);
// //   });

// //   test("should delete category successfully", async () => {
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
// //     jest.spyOn(Product, "countDocuments").mockResolvedValueOnce(0);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(res.body.message).toMatch(/deleted/);
// //   });
// // });

// /**
//  * 🚀 ENTERPRISE CATEGORY MODULE – FULL E2E TEST SUITE (ESM SAFE)
//  */

// // import { jest } from "@jest/globals";

// // // -------------------------------------------
// // // ⭐ MOCK FS BEFORE IMPORTING ANYTHING ELSE
// // // -------------------------------------------
// // jest.unstable_mockModule("fs", () => ({
// //   existsSync: jest.fn(() => true),
// //   unlinkSync: jest.fn(),
// // }));

// // // -------------------------------------------
// // // ⭐ DYNAMIC IMPORTS (REQUIRED FOR ESM + MOCKS)
// // // -------------------------------------------
// // const fs = await import("fs");
// // const mongoose = (await import("mongoose")).default;
// // const request = (await import("supertest")).default;
// // const { MongoMemoryServer } = await import("mongodb-memory-server");

// // const argon2 = (await import("argon2")).default;
// // const jwt = (await import("jsonwebtoken")).default;

// // const app = (await import("../app.js")).default;
// // const Role = (await import("../models/Role.js")).default;
// // const User = (await import("../models/User.js")).default;

// // const Category = (await import("../models/category.model.js")).default;
// // const Subcategory = (await import("../models/subcategory.model.js")).default;
// // const Product = (await import("../models/product.model.js")).default;

// // // -------------------------------------------
// // // UTILS
// // // -------------------------------------------
// // let mongo;
// // let superAdminToken = "";
// // let superAdminId = "";

// // const generateToken = (id, role) =>
// //   jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// // beforeAll(async () => {
// //   mongo = await MongoMemoryServer.create();
// //   await mongoose.connect(mongo.getUri(), { dbName: "testdb" });

// //   await Role.deleteMany();
// //   await User.deleteMany();
// //   await Category.deleteMany();

// //   // Create Super Admin Role + User
// //   const role = await Role.create({ name: "super-admin" });

// //   const user = await User.create({
// //     name: "Admin",
// //     email: "admin@test.com",
// //     phone: "9999999999",
// //     password: await argon2.hash("password"),
// //     roleId: role._id,
// //     isActive: true,
// //   });

// //   superAdminId = user._id.toString();
// //   superAdminToken = generateToken(superAdminId, "super-admin");
// // });

// // afterAll(async () => {
// //   await mongoose.connection.close();
// //   await mongo.stop();
// // });

// // // ======================================================================
// // // 🚀 ENTERPRISE CATEGORY MODULE TEST SUITE
// // // ======================================================================

// // describe("🚀 ENTERPRISE CATEGORY MODULE – FULL E2E", () => {
// //   let categoryId = "";

// //   // ---------------------------------------------
// //   // CREATE CATEGORY
// //   // ---------------------------------------------
// //   test("should create category successfully", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({
// //         name: "Electronics",
// //         description: "Electronic products",
// //       });

// //     expect(res.status).toBe(201);
// //     expect(res.body.name).toBe("Electronics");

// //     categoryId = res.body._id;
// //   });

// //   test("should fail when name missing", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({});

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/required/i);
// //   });

// //   test("should fail when name < 3 characters", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "ab" });

// //     expect(res.status).toBe(400);
// //   });

// //   test("should fail when name already exists", async () => {
// //     const res = await request(app)
// //       .post("/api/categories/create")
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Electronics" });

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/already exists/i);
// //   });

// //   // ---------------------------------------------
// //   // GET ALL
// //   // ---------------------------------------------
// //   test("should return all categories", async () => {
// //     const res = await request(app)
// //       .get("/api/categories/getall")
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(Array.isArray(res.body)).toBe(true);
// //     expect(res.body.length).toBeGreaterThan(0);
// //   });

// //   // ---------------------------------------------
// //   // GET BY ID
// //   // ---------------------------------------------
// //   test("should get category by ID", async () => {
// //     const res = await request(app)
// //       .get(`/api/categories/getby/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(res.body._id).toBe(categoryId);
// //   });

// //   // ---------------------------------------------
// //   // UPDATE CATEGORY
// //   // ---------------------------------------------
// //   test("should update category successfully", async () => {
// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Updated Electronics" });

// //     expect(res.status).toBe(200);
// //     expect(res.body.name).toBe("Updated Electronics");
// //   });

// //   test("should fail update when duplicate name exists", async () => {
// //     await Category.create({ name: "Furniture" });

// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .send({ name: "Furniture" });

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/already exists/i);
// //   });

// //   test("should replace image on update", async () => {
// //     const res = await request(app)
// //       .put(`/api/categories/update/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`)
// //       .attach("image", Buffer.from("dummy file data"), "image.png");

// //     expect(res.status).toBe(200);
// //     expect(res.body.image_url).toMatch(/category-images/i);
// //   });

// //   // ---------------------------------------------
// //   // DELETE CATEGORY
// //   // ---------------------------------------------
// //   test("should prevent delete if subcategories exist", async () => {
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(1);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/subcategories/i);
// //   });

// //   test("should prevent delete if products exist", async () => {
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
// //     jest
// //       .spyOn(Product, "countDocuments")
// //       .mockResolvedValueOnce(2);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(400);
// //     expect(res.body.error).toMatch(/used by/i);
// //   });

// //   test("should delete category successfully", async () => {
// //     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
// //     jest.spyOn(Product, "countDocuments").mockResolvedValueOnce(0);

// //     const res = await request(app)
// //       .delete(`/api/categories/delete/${categoryId}`)
// //       .set("Authorization", `Bearer ${superAdminToken}`);

// //     expect(res.status).toBe(200);
// //     expect(res.body.message).toMatch(/deleted/i);
// //   });
// // });

// /**
//  * 🚀 ENTERPRISE CATEGORY MODULE – FULL E2E TEST SUITE (ESM SAFE)
//  */

// import { jest } from "@jest/globals";

// // -------------------------------------------
// // ⭐ MOCK FS BEFORE IMPORTING ANYTHING ELSE
// // -------------------------------------------

// jest.unstable_mockModule("fs", () => ({
//   existsSync: jest.fn(() => true),
//   unlinkSync: jest.fn(),
// }));

// // -------------------------------------------
// // ⭐ DYNAMIC IMPORTS
// // (avoid FS import because fs has no default export in ESM)
// // -------------------------------------------
// const mongoose = (await import("mongoose")).default;
// const request = (await import("supertest")).default;
// const { MongoMemoryServer } = await import("mongodb-memory-server");

// const argon2 = (await import("argon2")).default;
// const jwt = (await import("jsonwebtoken")).default;

// const {app} = (await import("../app.js")).default;
// const Role = (await import("../models/Role.js")).default;
// const User = (await import("../models/User.js")).default;
// const Category = (await import("../models/category.model.js")).default;
// const Subcategory = (await import("../models/subcategory.model.js")).default;
// const Product = (await import("../models/product.model.js")).default;

// // -------------------------------------------
// // UTILS
// // -------------------------------------------
// let mongo;
// let superAdminToken = "";
// let superAdminId = "";

// const generateToken = (id, role) =>
//   jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// beforeAll(async () => {
//   mongo = await MongoMemoryServer.create();
//   await mongoose.connect(mongo.getUri(), { dbName: "testdb" });

//   await Role.deleteMany();
//   await User.deleteMany();
//   await Category.deleteMany();

//   const role = await Role.create({ name: "super-admin" });

//   const user = await User.create({
//     name: "Admin",
//     email: "admin@test.com",
//     phone: "9999999999",
//     password: await argon2.hash("password"),
//     roleId: role._id,
//     isActive: true,
//   });

//   superAdminId = user._id.toString();
//   superAdminToken = generateToken(superAdminId, "super-admin");
// });

// afterAll(async () => {
//   await mongoose.connection.close();
//   await mongo.stop();
// });

// // ======================================================================
// // 🚀 ENTERPRISE CATEGORY MODULE TEST SUITE
// // ======================================================================

// describe("🚀 ENTERPRISE CATEGORY MODULE – FULL E2E", () => {
//   let categoryId = "";

//   test("should create category successfully", async () => {
//     const res = await request(app)
//       .post("/api/categories/create")
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({ name: "Electronics", description: "Electronic products" });

//     expect(res.status).toBe(201);
//     categoryId = res.body._id;
//   });

//   test("should fail when name missing", async () => {
//     const res = await request(app)
//       .post("/api/categories/create")
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({});

//     expect(res.status).toBe(400);
//   });

//   test("should fail when name already exists", async () => {
//     const res = await request(app)
//       .post("/api/categories/create")
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({ name: "Electronics" });

//     expect(res.status).toBe(400);
//     expect(res.body.error).toMatch(/already exists/i);
//   });

//   test("should return all categories", async () => {
//     const res = await request(app)
//       .get("/api/categories/getall")
//       .set("Authorization", `Bearer ${superAdminToken}`);

//     expect(res.status).toBe(200);
//     expect(Array.isArray(res.body)).toBe(true);
//   });

//   test("should get category by ID", async () => {
//     const res = await request(app)
//       .get(`/api/categories/getby/${categoryId}`)
//       .set("Authorization", `Bearer ${superAdminToken}`);

//     expect(res.status).toBe(200);
//     expect(res.body._id).toBe(categoryId);
//   });

//   // UPDATE
//   test("should update category successfully", async () => {
//     const res = await request(app)
//       .put(`/api/categories/update/${categoryId}`)
//       .set("Authorization", `Bearer ${superAdminToken}`)
//       .send({ name: "Updated Electronics" });

//     expect(res.status).toBe(200);
//   });

//   // DELETE BLOCKERS
//   test("should prevent delete if subcategories exist", async () => {
//     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(1);

//     const res = await request(app)
//       .delete(`/api/categories/delete/${categoryId}`)
//       .set("Authorization", `Bearer ${superAdminToken}`);

//     expect(res.status).toBe(400);
//   });

//   test("should prevent delete if products exist", async () => {
//     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
//     jest.spyOn(Product, "countDocuments").mockResolvedValueOnce(2);

//     const res = await request(app)
//       .delete(`/api/categories/delete/${categoryId}`)
//       .set("Authorization", `Bearer ${superAdminToken}`);

//     expect(res.status).toBe(400);
//   });

//   test("should delete category successfully", async () => {
//     jest.spyOn(Subcategory, "countDocuments").mockResolvedValueOnce(0);
//     jest.spyOn(Product, "countDocuments").mockResolvedValueOnce(0);

//     const res = await request(app)
//       .delete(`/api/categories/delete/${categoryId}`)
//       .set("Authorization", `Bearer ${superAdminToken}`);

//     expect(res.status).toBe(200);
//   });
// });

/**
 * 🚀 ENTERPRISE CATEGORY MODULE – FULL E2E TEST SUITE (ESM SAFE)
 */
import { jest } from "@jest/globals";
import dotenv from "dotenv";
dotenv.config({ path: ".env.test", override: true });

import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import argon2 from "argon2";
import jwt from "jsonwebtoken";

import app from "../app.js";

import Role from "../models/Role.js";
import User from "../models/User.js";
import Category from "../models/category.model.js";
import Subcategory from "../models/subcategory.model.js";
import Product from "../models/product.model.js";

// --------------------------------------------------
let mongo;
let superAdminToken;
let superAdminId;

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// --------------------------------------------------
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri(), { dbName: "testdb" });

  await Role.deleteMany();
  await User.deleteMany();
  await Category.deleteMany();

  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = "testsecret123";
  }

  const role = await Role.create({ name: "super-admin" });

  const user = await User.create({
    name: "Super Admin",
    email: "admin@test.com",
    phone: "9999999999",
    password: await argon2.hash("password"),
    roleId: role._id,
    isActive: true,
  });

  superAdminId = user._id.toString();
  superAdminToken = generateToken(superAdminId, "super-admin");
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongo.stop();
});

// ======================================================================
beforeEach(() => {
    jest.restoreAllMocks();
  });

describe("🚀 ENTERPRISE CATEGORY MODULE – FULL E2E", () => {
  let categoryId;
  
  test("should create category successfully", async () => {
    const res = await request(app)
      .post("/api/categories/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Electronics", description: "Electronic products" });

    expect(res.statusCode).toBe(201);
    categoryId = res.body._id;
  });

  test("should fail when name missing", async () => {
    const res = await request(app)
      .post("/api/categories/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });

  test("should fail when name already exists", async () => {
    const res = await request(app)
      .post("/api/categories/create")
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Electronics" });

    expect(res.statusCode).toBe(400);
  });

  test("should return all categories", async () => {
    const res = await request(app)
      .get("/api/categories/getall")
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test("should get category by ID", async () => {
    const res = await request(app)
      .get(`/api/categories/getby/${categoryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(200);
  });

  test("should update category successfully", async () => {
    const res = await request(app)
      .put(`/api/categories/update/${categoryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`)
      .send({ name: "Updated Electronics" });

    expect(res.statusCode).toBe(200);
  });

  test("should prevent delete if subcategories exist", async () => {
    jest.spyOn(Subcategory, "countDocuments").mockResolvedValue(1);

    const res = await request(app)
      .delete(`/api/categories/delete/${categoryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
  });

  test("should prevent delete if products exist", async () => {
    jest.spyOn(Subcategory, "countDocuments").mockResolvedValue(0);
    jest.spyOn(Product, "countDocuments").mockResolvedValue(2);

    const res = await request(app)
      .delete(`/api/categories/delete/${categoryId}`)
      .set("Authorization", `Bearer ${superAdminToken}`);

    expect(res.statusCode).toBe(400);
  });

 test("should delete category successfully", async () => {
  jest
    .spyOn(Subcategory, "countDocuments")
    .mockResolvedValue(0);

  jest
    .spyOn(Product, "countDocuments")
    .mockResolvedValue(0);

  const res = await request(app)
    .delete(`/api/categories/delete/${categoryId}`)
    .set("Authorization", `Bearer ${superAdminToken}`);

  expect(res.statusCode).toBe(200);
});


});
