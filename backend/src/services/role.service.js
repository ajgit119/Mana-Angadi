import Role from "../models/Role.js";

// ✅ CREATE ROLE (Admin)
export const createRoleService = async (data) => {
 
  const role = await Role.create({
    name: data.name,
    description: data.description,
    
  });

  return role;
};

// ✅ GET ALL ROLES
export const getAllRolesService = async () => {
  return Role.find();  // removed isActive filter
};

// ✅ GET ROLE BY ID
export const getRoleByIdService = async (id) => {
  return Role.findById(id);
};

// ✅ UPDATE ROLE
export const updateRoleService = async (id, data) => {
  return Role.findByIdAndUpdate(id, data, { new: true });
};

// ❌ HARD DELETE ROLE (permanent delete)
export const deleteRoleService = async (id) => {
  return Role.findByIdAndDelete(id);
};
