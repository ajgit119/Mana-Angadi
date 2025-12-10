import {
  createEmployeeService,
  getAllEmployeesService,
  updateEmployeeService,
  deactivateEmployeeService,
} from "../services/employee.service.js";

// ✅ CREATE EMPLOYEE
export const createEmployee = async (req, res) => {
  try {
    const employee = await createEmployeeService(req.body);

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      employee,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ GET ALL EMPLOYEES
export const getAllEmployees = async (req, res) => {
  try {
    const employees = await getAllEmployeesService();

    res.json({
      success: true,
      total: employees.length,
      employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ UPDATE EMPLOYEE
export const updateEmployee = async (req, res) => {
  try {
    const employee = await updateEmployeeService(
      req.params.id,
      req.body
    );

    res.json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ DEACTIVATE EMPLOYEE
export const deactivateEmployee = async (req, res) => {
  try {
    const employee = await deactivateEmployeeService(req.params.id);

    res.json({
      success: true,
      message: "Employee deactivated successfully",
      employee,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
