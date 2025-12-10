import Employee from "../models/Employee.js";
import User from "../models/User.js";

// ✅ CREATE EMPLOYEE (Admin Only)
export const createEmployeeService = async (data) => {
  const { userId, department, designation, permissions } = data;

  // ✅ Ensure user exists
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  // ✅ Ensure user role is employee
  if (user.role !== "employee") {
    user.role = "employee";
    await user.save();
  }

  // ✅ Prevent duplicate employee record
  const exists = await Employee.findOne({ userId });
  if (exists) {
    throw new Error("Employee already exists");
  }

  const employee = await Employee.create({
    userId,
    department,
    designation,
    permissions,
  });

  return employee;
};

// ✅ GET ALL EMPLOYEES
export const getAllEmployeesService = async () => {
  return Employee.find().populate("userId", "name email phone role");
};

// ✅ UPDATE EMPLOYEE
export const updateEmployeeService = async (id, data) => {
  return Employee.findByIdAndUpdate(id, data, { new: true });
};

// ✅ DELETE / DEACTIVATE EMPLOYEE
export const deactivateEmployeeService = async (id) => {
  return Employee.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );
};
