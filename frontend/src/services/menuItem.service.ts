import { API_ENDPOINTS, apiRequest } from "./api";
import type { Category } from "./category.service";
import type { Tag } from "./tag.service";

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  tags?: Tag[];
  category?: Category | null;
}

export interface MenuItemPayload {
  name: string;
  description: string;
  price: number;
  tags?: number[];
  categoryId?: number | null;
}

export interface MenuItemsQuery {
  limit?: number;
  skip?: number;
  categoryId?: number;
  name?: string;
}

interface MenuItemsResponse {
  menuItems?: MenuItem[];
}

function buildQueryString(query?: MenuItemsQuery): string {
  const params = new URLSearchParams();

  if (query?.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query?.skip !== undefined) {
    params.set("skip", String(query.skip));
  }

  if (query?.categoryId !== undefined) {
    params.set("categoryId", String(query.categoryId));
  }

  if (query?.name && query.name.trim() !== "") {
    params.set("name", query.name.trim());
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function getMenuItems(
  query?: MenuItemsQuery
): Promise<MenuItem[]> {
  const endpoint = `${API_ENDPOINTS.menuItems.base}${buildQueryString(query)}`;
  const data = await apiRequest<MenuItemsResponse | MenuItem[]>(endpoint, {
    method: "GET",
    errorMessage: "Erro ao buscar pratos"
  });

  if (Array.isArray(data)) {
    return data;
  }

  return data.menuItems ?? [];
}

export async function getMenuItemById(id: number): Promise<MenuItem> {
  return await apiRequest<MenuItem>(API_ENDPOINTS.menuItems.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar prato"
  });
}

export async function createMenuItem(
  payload: MenuItemPayload
): Promise<MenuItem> {
  return await apiRequest<MenuItem>(API_ENDPOINTS.menuItems.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar prato"
  });
}

export async function updateMenuItem(
  id: number,
  payload: MenuItemPayload
): Promise<void> {
  await apiRequest<void>(API_ENDPOINTS.menuItems.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao editar prato"
  });
}

export async function patchMenuItem(
  id: number,
  payload: Partial<MenuItemPayload>
): Promise<MenuItem> {
  return await apiRequest<MenuItem>(API_ENDPOINTS.menuItems.byId(id), {
    method: "PATCH",
    body: payload,
    errorMessage: "Erro ao atualizar prato"
  });
}

export async function deleteMenuItem(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.menuItems.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir prato"
  });
}

export const menuItemService = {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  patchMenuItem,
  deleteMenuItem
};
