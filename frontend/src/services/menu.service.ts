import { API_ENDPOINTS, apiRequest } from "./api";

export interface MenuItem {
  id: number;
  name: string;
  description?: string;
  price?: number;
}

export interface MenuToMenuItem {
  id: number;
  price: number;
  menuItem: MenuItem;
}

export interface Menu {
  id: number;
  name: string;
  menu_date: string;
  menuToMenuItems?: MenuToMenuItem[];
}

export interface MenuPayload {
  name: string;
  menu_date: string;
}

interface MenusResponse {
  menus?: Menu[];
}

export async function getMenus(): Promise<Menu[]> {
  const data = await apiRequest<MenusResponse | Menu[]>(
    API_ENDPOINTS.menus.base,
    {
      method: "GET",
      errorMessage: "Erro ao buscar cardápios"
    }
  );

  if (Array.isArray(data)) {
    return data;
  }

  return data.menus ?? [];
}

export async function getMenuById(id: number): Promise<Menu> {
  return await apiRequest<Menu>(API_ENDPOINTS.menus.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar cardápio"
  });
}

export async function createMenu(payload: MenuPayload): Promise<Menu> {
  return await apiRequest<Menu>(API_ENDPOINTS.menus.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar cardápio"
  });
}

export async function updateMenu(
  id: number,
  payload: MenuPayload
): Promise<Menu> {
  return await apiRequest<Menu>(API_ENDPOINTS.menus.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao editar cardápio"
  });
}

export async function deleteMenu(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.menus.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir cardápio"
  });
}

export const menuService = {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu
};
