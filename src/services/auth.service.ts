export interface AuthUser {
  id: number;
  role: "HR" | "ADMIN" | string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

const API_BASE_URL = "http://localhost:3000";

const TOKEN_STORAGE_KEY = "hrtech_token";
const USER_STORAGE_KEY = "hrtech_user";

class AuthService {
  public async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password
      })
    });

    const responseData: unknown = await response.json();

    if (!response.ok) {
      const message = this.extractErrorMessage(responseData);
      throw new Error(message);
    }

    const parsed = this.parseLoginResponse(responseData);

    localStorage.setItem(TOKEN_STORAGE_KEY, parsed.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(parsed.user));

    return parsed;
  }

  public logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }

  public getToken(): string | null {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  public getUser(): AuthUser | null {
    const rawUser = localStorage.getItem(USER_STORAGE_KEY);

    if (!rawUser) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(rawUser);

      if (
        typeof parsed === "object" &&
        parsed !== null &&
        typeof (parsed as Record<string, unknown>).id === "number" &&
        typeof (parsed as Record<string, unknown>).role === "string"
      ) {
        return {
          id: (parsed as Record<string, unknown>).id as number,
          role: (parsed as Record<string, unknown>).role as string
        };
      }

      return null;
    } catch {
      return null;
    }
  }

  public isAuthenticated(): boolean {
    const token = this.getToken();
    return typeof token === "string" && token.trim().length > 0;
  }

  private parseLoginResponse(data: unknown): LoginResponse {
    if (typeof data !== "object" || data === null) {
      throw new Error("Respuesta de login inválida");
    }

    // 🔥 EL BUG ESTABA AQUÍ: Le dijimos que busque "access_token" como lo manda el backend
    const tokenValue = (data as Record<string, unknown>).access_token;
    const userValue = (data as Record<string, unknown>).user;

    if (typeof tokenValue !== "string" || tokenValue.trim().length === 0) {
      throw new Error("El token no llegó en la respuesta");
    }

    if (typeof userValue !== "object" || userValue === null) {
      throw new Error("El usuario no llegó en la respuesta");
    }

    const userId = (userValue as Record<string, unknown>).id;
    const userRole = (userValue as Record<string, unknown>).role;

    if (typeof userId !== "number") {
      throw new Error("El id de usuario es inválido");
    }

    if (typeof userRole !== "string" || userRole.trim().length === 0) {
      throw new Error("El rol de usuario es inválido");
    }

    return {
      token: tokenValue,
      user: {
        id: userId,
        role: userRole
      }
    };
  }

  private extractErrorMessage(data: unknown): string {
    if (typeof data === "object" && data !== null) {
      const message = (data as Record<string, unknown>).message;
      if (typeof message === "string" && message.trim().length > 0) {
        return message;
      }
    }

    return "No se pudo iniciar sesión";
  }
}

export const authService = new AuthService();