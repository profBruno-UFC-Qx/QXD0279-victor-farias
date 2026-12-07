import { API_ENDPOINTS, apiRequest } from "./api";
import type { Category } from "./category.service";
import type { MenuStyle } from "./menuStyle.service";
import type { Tag } from "./tag.service";

export interface MenuItem {
  id: number;
  name: string;
  description?: string;
  price?: number;
  tags?: Tag[];
}

export interface MenuToMenuItem {
  id: number;
  price: number;
  position: number;
  menuItem: MenuItem;
  category?: Category | null;
}

export interface Menu {
  id: number;
  name: string;
  menu_date: string;
  menuToMenuItems?: MenuToMenuItem[];
  categories?: Category[];
  menuStyle?: MenuStyle | null;
}

export interface MenuPayload {
  name: string;
  menu_date: string;
  menuStyleId?: number | null;
}

export interface AddMenuItemPayload {
  id: number;
  price: number;
  categoryId?: number | null;
}

export interface UpdateMenuItemInMenuPayload {
  price?: number;
  categoryId?: number | null;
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

export async function patchMenu(
  id: number,
  payload: Partial<MenuPayload>
): Promise<Menu> {
  return await apiRequest<Menu>(API_ENDPOINTS.menus.byId(id), {
    method: "PATCH",
    body: payload,
    errorMessage: "Erro ao atualizar cardápio"
  });
}

export async function deleteMenu(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.menus.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir cardápio"
  });
}

export async function addItemsToMenu(
  menuId: number,
  menuItems: AddMenuItemPayload[]
): Promise<MenuToMenuItem[]> {
  return await apiRequest<MenuToMenuItem[]>(API_ENDPOINTS.menus.items(menuId), {
    method: "POST",
    body: { menuItems },
    errorMessage: "Erro ao adicionar item ao cardápio"
  });
}

export async function updateMenuItemInMenu(
  menuId: number,
  itemId: number,
  payload: UpdateMenuItemInMenuPayload
): Promise<MenuToMenuItem> {
  return await apiRequest<MenuToMenuItem>(
    API_ENDPOINTS.menus.itemById(menuId, itemId),
    {
      method: "PATCH",
      body: payload,
      errorMessage: "Erro ao atualizar item no cardápio"
    }
  );
}

export async function removeItemFromMenu(
  menuId: number,
  itemId: number
): Promise<void> {
  await apiRequest<{ message: string }>(
    API_ENDPOINTS.menus.itemById(menuId, itemId),
    {
      method: "DELETE",
      errorMessage: "Erro ao remover item do cardápio"
    }
  );
}

export async function reorderMenuItems(
  menuId: number,
  itemIds: number[]
): Promise<Menu> {
  return await apiRequest<Menu>(API_ENDPOINTS.menus.reorder(menuId), {
    method: "PATCH",
    body: { itemIds },
    errorMessage: "Erro ao reordenar itens do cardápio"
  });
}

export const menuService = {
  getMenus,
  getMenuById,
  createMenu,
  updateMenu,
  patchMenu,
  deleteMenu,
  addItemsToMenu,
  updateMenuItemInMenu,
  removeItemFromMenu,
  reorderMenuItems
};
