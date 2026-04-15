import { authService } from "./auth.service";
import type { AiInsightsResponse } from "../types/ai";

const API_BASE_URL = "http://localhost:3000";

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

export const getInsights = async (): Promise<AiInsightsResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/ai/insights?lang=es`, {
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
        : "No se pudo obtener el análisis de IA.";
    throw new Error(message);
  }

  if (typeof payload !== "object" || payload === null) {
    throw new Error("Respuesta inválida del servicio de IA.");
  }

  return payload as AiInsightsResponse;
};