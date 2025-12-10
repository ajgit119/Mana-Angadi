import {
  createRoleService,
  getAllRolesService,
  getRoleByIdService,
  updateRoleService,
  deleteRoleService,
} from "../services/role.service.js";

// ✅ CREATE ROLE (ADMIN)
export const createRole = async (req, res) => {
  try {
    const role = await createRoleService(req.body);

    res.status(201).json({
      success: true,
      message: "Role created successfully",
      role,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ✅ GET ALL ROLES
export const getAllRoles = async (req, res) => {
  try {
    const roles = await getAllRolesService();

    res.json({
      success: true,
      total: roles.length,
      roles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ GET ROLE BY ID
export const getRoleById = async (req, res) => {
  try {
    const role = await getRoleByIdService(req.params.id);

    if (!role) {
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });
    }

    res.json({
      success: true,
      role,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ UPDATE ROLE
export const updateRole = async (req, res) => {
  try {
    const role = await updateRoleService(req.params.id, req.body);

    if (!role) {
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });
    }

    res.json({
      success: true,
      message: "Role updated successfully",
      role,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ✅ DELETE ROLE
export const deleteRole = async (req, res) => {
  try {
    const deleted = await deleteRoleService(req.params.id);

    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Role not found" });
    }

    res.json({
      success: true,
      message: "Role deleted successfully",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
