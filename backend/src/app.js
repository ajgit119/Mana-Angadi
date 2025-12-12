import express from "express";
import cors from "cors";
import helmet from "helmet";
import vendorRoutes from "./routes/vendor.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import userRoutes from "./routes/user.routes.js";
import roleRoutes from "./routes/role.routes.js";
import addressRoutes from "./routes/address.routes.js";
import regionRoutes from "./routes/region.routes.js";
import storeRoutes from "./routes/store.routes.js";
import orderRoutes from "./routes/order.routes.js";
import vendorOutletRoutes from "./routes/vendorOutlet.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import paymentMethodRoutes from "./routes/paymentMethod.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import subcategoryRoutes from "./routes/subcategory.routes.js";
import productRoutes from "./routes/product.routes.js";
import productVariantRoutes from "./routes/productVariant.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import cartitemRoutes from "./routes/cartItem.routes.js";
import orderItemRoutes from "./routes/orderItem.routes.js";
import orderStatusHistoryRoutes from "./routes/orderStatusHistory.routes.js";
import refundRoutes from "./routes/refund.routes.js";
import couponRoutes from "./routes/coupon.routes.js";
import couponRedemptionRoutes from "./routes/couponRedemption.routes.js";
import deliveryPartnerRoutes from "./routes/deliveryPartner.routes.js";
import deliveryAssignmentRoutes from "./routes/deliveryAssignment.routes.js";
import deliveryEventRoutes from "./routes/deliveryEvent.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import deliveryTrackingRoutes from "./routes/deliveryTracking.routes.js";
import reviewMediaRoutes from "./routes/reviewMedia.routes.js";
import favaoriteRoutes from "./routes/favorite.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());

app.use("/api/users", userRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/vendors", vendorRoutes);
app.use("/api/admin/employees", employeeRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/vendor-outlets", vendorOutletRoutes);
app.use("/api/carts", cartRoutes);
app.use("/api/payment-methods", paymentMethodRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subcategoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/product-variants", productVariantRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/cart-items", cartitemRoutes); // Added cart-items route
app.use("/api/order-items", orderItemRoutes); // Added order-items route
app.use("/api/order-status-history", orderStatusHistoryRoutes);
app.use("/api/refunds", refundRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/coupon-redemptions", couponRedemptionRoutes);
app.use("/api/delivery-partners", deliveryPartnerRoutes);
app.use("/api/delivery-assignments", deliveryAssignmentRoutes);
app.use("/api/delivery-events", deliveryEventRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/delivery-trackings", deliveryTrackingRoutes);
app.use("/api/review-media", reviewMediaRoutes);
app.use("/api/favorites", favaoriteRoutes);

app.get("/", (req, res) => {
  res.send("MANA ANGADI Backend Running ✅");
});

export default app;
