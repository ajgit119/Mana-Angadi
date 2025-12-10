const mockMulter = () => ({
  single: () => (req, res, next) => {
    req.file = { path: "uploads/profile-images/test.png" };
    next();
  }
});

export default mockMulter;
