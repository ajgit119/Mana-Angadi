import express from "express";
import {
  registerUser,
  verifyOtp,
  toggleUserStatus,
  loginUser,
  getAllUsers,
  getUserById,
  getUsersByRole,
  updateUser,
  //   blockUser,
  //   unblockUser,
  deleteUser,
  changePassword,
  forgetPassword,
} from "../controllers/user.controller.js";
import {
  protect,
  authorizeRoles,
  allowOnlySuperAdmin,
} from "../middlewares/auth.middleware.js";
import { uploadProfileImage as upload } from "../middlewares/upload.middleware.js";
import { uploadTo } from "../middlewares/upload.js";

const router = express.Router();

router.post(
  "/register",
  uploadTo("profile-images", "user").single("profileImage"),
  registerUser
);
router.post("/verify-otp", verifyOtp);
router.post("/login", loginUser);
router.patch(
  "/toggle-status/:id",
  protect,
  allowOnlySuperAdmin,
  toggleUserStatus
);
router.get("/getall", protect, allowOnlySuperAdmin, getAllUsers);
router.get("/by-role/:role", protect, allowOnlySuperAdmin, getUsersByRole);
router.get("/getby/:id", protect, allowOnlySuperAdmin, getUserById);
router.put(
  "/update/:id",
  protect,
  allowOnlySuperAdmin,
  uploadTo("profile-images", "user").single("profileImage"),
  updateUser
);
// router.put("/block/:id", protect, authorizeRoles("admin", "super-admin"), blockUser);
// router.put("/unblock/:id", protect, authorizeRoles("admin", "super-admin"), unblockUser);
router.delete("/delete/:id", protect, allowOnlySuperAdmin, deleteUser);
router.put("/change-password", protect, changePassword);
router.post("/forget-password", forgetPassword);

export default router;
