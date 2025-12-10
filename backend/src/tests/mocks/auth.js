export const protect = (req, res, next) => {
  req.user = {
    _id: "abc123",
    roleId: { name: "super-admin" },
    isBlocked: false
  };
  next();
};

export const authorizeRoles = () => (req, res, next) => next();

export const allowOnlySuperAdmin = (req, res, next) => next();
