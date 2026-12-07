import { API_ENDPOINTS, apiRequest } from "./api";
import type { UserRole } from "@/stores/auth";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  role: UserRole;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password?: string;
  role?: UserRole;
}

export interface UsersQuery {
  limit?: number;
  skip?: number;
  name?: string;
}

interface UsersResponse {
  users?: User[];
}

function buildQueryString(query?: UsersQuery): string {
  const params = new URLSearchParams();

  if (query?.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query?.skip !== undefined) {
    params.set("skip", String(query.skip));
  }

  if (query?.name && query.name.trim() !== "") {
    params.set("name", query.name.trim());
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function getUsers(query?: UsersQuery): Promise<User[]> {
  const endpoint = `${API_ENDPOINTS.users.base}${buildQueryString(query)}`;
  const data = await apiRequest<UsersResponse | User[]>(endpoint, {
    method: "GET",
    errorMessage: "Erro ao buscar usuários"
  });

  if (Array.isArray(data)) {
    return data;
  }

  return data.users ?? [];
}

export async function getUserById(id: number): Promise<User> {
  return await apiRequest<User>(API_ENDPOINTS.users.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar usuário"
  });
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  return await apiRequest<User>(API_ENDPOINTS.users.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar usuário"
  });
}

export async function updateUser(
  id: number,
  payload: UpdateUserPayload
): Promise<User> {
  return await apiRequest<User>(API_ENDPOINTS.users.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao editar usuário"
  });
}

export async function patchUser(
  id: number,
  payload: Partial<UpdateUserPayload>
): Promise<User> {
  return await apiRequest<User>(API_ENDPOINTS.users.byId(id), {
    method: "PATCH",
    body: payload,
    errorMessage: "Erro ao atualizar usuário"
  });
}

export async function deleteUser(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.users.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir usuário"
  });
}

export const userService = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  patchUser,
  deleteUser
};
