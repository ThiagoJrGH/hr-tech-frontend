import { authService } from "./auth.service";
import type { CreateEmployeeInput, Employee } from "../types/employee";

const API_BASE_URL = "http://localhost:3000";

interface EmployeesApiResponse {
  data?: Employee[];
}

const getAuthHeaders = (): HeadersInit => {
  const token = authService.getToken();

  if (!token) {
    throw new Error("No existe sesión activa. Inicia sesión nuevamente.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

export const getEmployees = async (): Promise<Employee[]> => {
  // Aquí está la magia: le pedimos hasta 100 resultados al backend
  const response = await fetch(`${API_BASE_URL}/api/employees?limit=100`, {
    method: "GET",
    headers: getAuthHeaders()
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      typeof (payload as Record<string, unknown>).message === "string"
        ? ((payload as Record<string, unknown>).message as string)
        : "No se pudo obtener el listado de empleados.";
    throw new Error(message);
  }

  if (typeof payload !== "object" || payload === null) {
    return [];
  }

  const typed = payload as EmployeesApiResponse;

  if (Array.isArray(typed.data)) {
    return typed.data;
  }

  return [];
};

export const createEmployee = async (data: CreateEmployeeInput): Promise<Employee> => {
  const response = await fetch(`${API_BASE_URL}/api/employees`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      department: data.department.trim(),
      position: data.position.trim(),
      base_salary: data.base_salary,
      hire_date: data.hire_date,
      performance_rating: data.performance_rating
    })
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      typeof (payload as Record<string, unknown>).message === "string"
        ? ((payload as Record<string, unknown>).message as string)
        : "No se pudo crear el empleado.";
    throw new Error(message);
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("Respuesta inválida al crear empleado.");
  }

  return payload as Employee;
};


export const updateEmployee = async (id: number, data: Partial<CreateEmployeeInput>): Promise<Employee> => {
  const response = await fetch(`${API_BASE_URL}/api/employees/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      first_name: data.first_name?.trim(),
      last_name: data.last_name?.trim(),
      department: data.department?.trim(),
      position: data.position?.trim(),
      base_salary: data.base_salary,
      hire_date: data.hire_date,
      performance_rating: data.performance_rating
    })
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      typeof (payload as Record<string, unknown>).message === "string"
        ? ((payload as Record<string, unknown>).message as string)
        : "No se pudo actualizar el empleado.";
    throw new Error(message);
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("Respuesta inválida al actualizar empleado.");
  }

  return payload as Employee;
};

export const deleteEmployee = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/api/employees/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      typeof (payload as Record<string, unknown>).message === "string"
        ? ((payload as Record<string, unknown>).message as string)
        : "No se pudo eliminar el empleado.";
    throw new Error(message);
  }
};