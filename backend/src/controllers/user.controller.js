import {
  registerUserService,
  verifyOtpService,
  toggleUserStatusService,
  loginUserService,
  getAllUsersService,
  getUserByIdService,
  getUsersByRoleService,
  updateUserService,
  // blockUserService,
  // unblockUserService,
  deleteUserService,
  changePasswordService,
  forgetPasswordService,
} from "../services/user.service.js";

// export const registerUser = async (req, res) => {
//   try {
//     const profileImage = req.file ? req.file.path : null;

//     const response = await registerUserService({
//       ...req.body,
//       profileImage,
//     });

//     // response ALREADY contains: success, id, name, email, role, profileImage, message
//     return res.status(201).json(response);

//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

export const registerUser = async (req, res) => {
  try {
    const profileImage = req.file ? req.file.path : null;

    const response = await registerUserService(
      {
        ...req.body,
        profileImage,
      },
      req.user // 🔥 pass logged-in user here
    );
    return res.status(201).json(response);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    // FIX: Pass separate params, not an object
    const response = await verifyOtpService(email, otp);

    return res.status(200).json(response);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { user, token } = await loginUserService(req.body);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const user = await toggleUserStatusService(req.params.id);

    return res.status(200).json({
      success: true,
      message: `User is now ${user.isActive ? "ACTIVE" : "INACTIVE"}`,
      data: { id: user._id, isActive: user.isActive },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await getAllUsersService();

    return res.status(200).json({
      success: true,
      total: users.length,
      data: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.roleId?.name,
        isActive: u.isActive,
        profileImage: u.profileImage,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const u = await getUserByIdService(req.params.id);

    if (!u) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.roleId?.name,
        isActive: u.isActive,
        profileImage: u.profileImage,
        createdAt: u.createdAt,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getUsersByRole = async (req, res) => {
  try {
    const users = await getUsersByRoleService(req.params.role);

    return res.status(200).json({
      success: true,
      total: users.length,
      data: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.roleId?.name,
        isActive: u.isActive,
        profileImage: u.profileImage,
      })),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updated = await updateUserService(
      req.params.id,
      req.body,
      req.file ? req.file.path : null
    );

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updated,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// export const deleteUser = async (req, res) => {
//   try {
//     const hard = req.query.hard === "true";

//     const result = await deleteUserService(req.params.id, { hard });

//     return res.status(200).json({
//       success: true,
//       message:
//         result.mode === "hard"
//           ? "User and all related data permanently deleted"
//           : "User soft-deleted successfully",
//       warning: result.warning,
//     });
//   } catch (error) {
//   const status = error.statusCode || 500;

//   return res.status(status).json({
//     success: false,
//     message: error.message,
//   });
// }
// };
export const deleteUser = async (req, res) => {
  try {
    const hard = req.query.hard === "true";

    const result = await deleteUserService(req.params.id, { hard });

    return res.status(200).json({
      success: true,
      message:
        result.mode === "hard"
          ? "User and all related data permanently deleted"
          : "User soft-deleted successfully",
      warning: result.warning,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};
export const changePassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    await changePasswordService(email, newPassword);

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const forgetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const response = await forgetPasswordService({ email });

    return res.status(200).json(response);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
