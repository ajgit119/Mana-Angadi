import express from "express";
import {
  createAddress,
  getAddressById,
  getAddressesByUserId,
  updateAddress,
  deleteAddress,
} from "../controllers/address.controller.js";

const router = express.Router();

// CRUD ROUTES
router.post("/create", createAddress);                     // Create
router.get("/getby/:id", getAddressById);                 // Get by address ID
router.get("/getbyuser/:userId", getAddressesByUserId);  // Get addresses by user ID
router.put("/update/:id", updateAddress);                  // Update
router.delete("/delete/:id", deleteAddress);               // Delete

export default router;
