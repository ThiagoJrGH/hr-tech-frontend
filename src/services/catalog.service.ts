import { authService } from "./auth.service";

const API_BASE_URL = "http://localhost:3000";

export interface PositionCatalog {
  id: number;
  name: string;
  departmentId: number;
}

export interface DepartmentCatalog {
  id: number;
  name: string;
  positions: PositionCatalog[];
}

export interface CreateDepartmentInput {
  name: string;
  positions: string[];
}

const getAuthHeaders = (): HeadersInit => {
  const token = authService.getToken();
  if (!token) throw new Error("No existe sesión activa.");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

export const getCatalogs = async (): Promise<DepartmentCatalog[]> => {
  const response = await fetch(`${API_BASE_URL}/api/catalogs`, {
    method: "GET",
    headers: getAuthHeaders()
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json.message || "Error al obtener catálogos");
  return json.data || [];
};

export const createDepartment = async (data: CreateDepartmentInput): Promise<DepartmentCatalog> => {
  const response = await fetch(`${API_BASE_URL}/api/catalogs/departments`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json.message || "Error al crear departamento");
  return json;
};