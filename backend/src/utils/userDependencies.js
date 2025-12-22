// utils/userDependencies.js
export const getUserDependencies = async (userId) => {
  const deps = {};

  deps.addresses = await Address.countDocuments({ user_id: userId });
  deps.ordersByUser = await Order.countDocuments({ user_id: userId });

  const vendor = await Vendor.findOne({ owner_user_id: userId });
  if (vendor) {
    deps.vendor = 1;

    deps.products = await Product.countDocuments({ vendor_id: vendor._id });
    deps.vendorOutlets = await VendorOutlet.countDocuments({ vendor_id: vendor._id });

    const outletIds = await VendorOutlet.find(
      { vendor_id: vendor._id },
      { _id: 1 }
    );

    if (outletIds.length > 0) {
      const ids = outletIds.map(o => o._id);

      deps.ordersByOutlet = await Order.countDocuments({
        vendor_outlet_id: { $in: ids },
      });

      const carts = await Cart.find(
        { vendor_outlet_id: { $in: ids } },
        { _id: 1 }
      );

      deps.carts = carts.length;

      if (carts.length > 0) {
        deps.cartItems = await CartItem.countDocuments({
          cart_id: { $in: carts.map(c => c._id) },
        });
      }
    }
  }

  // Remove zero values
  Object.keys(deps).forEach(
    k => deps[k] === 0 && delete deps[k]
  );

  return deps;
};
