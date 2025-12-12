import { Router } from "express";
import FavoriteController from "../controllers/favorite.controller.js";

const router = Router();

// Create favorite
router.post("/add", FavoriteController.add);

// Get all favorites for a user
router.get("/user/:user_id", FavoriteController.getUserFavorites);

// Remove favorite by ID
//router.delete("/delete/:id", FavoriteController.remove);

// Remove by user + product/vendor
router.post("/unfavorite", FavoriteController.unfavorite);

export default router;
