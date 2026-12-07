import { computed, ref } from "vue";
import { acceptHMRUpdate, defineStore } from "pinia";
import { API_ENDPOINTS, apiRequest } from "@/services/api";

export type UserRole = "admin" | "kitchen" | "moderator";

export interface AuthUser {
  id: number;
  username: string;
  role: UserRole;
}

interface JwtPayload {
  id?: number;
  username?: string;
  role?: string;
  exp?: number;
}

interface TokenResponse {
  token: string;
}

const TOKEN_STORAGE_KEY = "token";
const VALID_ROLES = new Set<UserRole>(["admin", "kitchen", "moderator"]);

function isValidRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.has(value as UserRole);
}

function decodeJwtPayload(token: string): AuthUser | null {
  try {
    const parts = token.split(".");
    const payloadPart = parts[1];
    if (!payloadPart) {
      return null;
    }

    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    const decoded = JSON.parse(json) as JwtPayload;

    if (typeof decoded.exp === "number" && decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    if (typeof decoded.username !== "string" || !isValidRole(decoded.role)) {
      return null;
    }

    return {
      id: typeof decoded.id === "number" ? decoded.id : 0,
      username: decoded.username,
      role: decoded.role
    };
  } catch {
    return null;
  }
}

function readStoredSession(): { token: string | null; user: AuthUser | null } {
  const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!storedToken) {
    return { token: null, user: null };
  }

  const parsedUser = decodeJwtPayload(storedToken);
  if (!parsedUser) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return { token: null, user: null };
  }

  return { token: storedToken, user: parsedUser };
}

export const useAuthStore = defineStore("auth", () => {
  const initialSession = readStoredSession();

  const token = ref<string | null>(initialSession.token);
  const user = ref<AuthUser | null>(initialSession.user);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const role = computed<UserRole | null>(() => user.value?.role ?? null);
  const isAdmin = computed(() => user.value?.role === "admin");

  function hasRole(...allowedRoles: UserRole[]): boolean {
    if (!user.value) {
      return false;
    }
    return allowedRoles.includes(user.value.role);
  }

  async function login(username: string, password: string): Promise<void> {
    const data = await apiRequest<TokenResponse>(API_ENDPOINTS.token, {
      method: "POST",
      body: { username, password },
      errorMessage: "Usuário ou senha inválidos"
    });

    const decodedUser = decodeJwtPayload(data.token);
    if (!decodedUser) {
      throw new Error("Token de autenticação inválido");
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    token.value = data.token;
    user.value = decodedUser;
  }

  function logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    token.value = null;
    user.value = null;
  }

  function hydrate(): void {
    const session = readStoredSession();
    token.value = session.token;
    user.value = session.user;
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    isAdmin,
    hasRole,
    login,
    logout,
    hydrate
  };
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
