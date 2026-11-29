import { API_ENDPOINTS, apiRequest } from "./api";

export interface MenuStyle {
  id: number;
  primaryColor: string;
  secondaryColor: string;
}

export interface MenuStylePayload {
  primaryColor: string;
  secondaryColor: string;
}

interface MenuStylesResponse {
  menuStyles?: MenuStyle[];
}

export async function getMenuStyles(): Promise<MenuStyle[]> {
  const data = await apiRequest<MenuStylesResponse | MenuStyle[]>(
    API_ENDPOINTS.menuStyles.base,
    {
      method: "GET",
      errorMessage: "Erro ao buscar estilos"
    }
  );

  if (Array.isArray(data)) {
    return data;
  }

  return data.menuStyles ?? [];
}

export async function getMenuStyleById(id: number): Promise<MenuStyle> {
  return await apiRequest<MenuStyle>(API_ENDPOINTS.menuStyles.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar estilo"
  });
}

export async function createMenuStyle(
  payload: MenuStylePayload
): Promise<MenuStyle> {
  return await apiRequest<MenuStyle>(API_ENDPOINTS.menuStyles.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar estilo"
  });
}

export async function updateMenuStyle(
  id: number,
  payload: MenuStylePayload
): Promise<MenuStyle> {
  return await apiRequest<MenuStyle>(API_ENDPOINTS.menuStyles.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao atualizar estilo"
  });
}

export async function deleteMenuStyle(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.menuStyles.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir estilo"
  });
}

export const menuStyleService = {
  getMenuStyles,
  getMenuStyleById,
  createMenuStyle,
  updateMenuStyle,
  deleteMenuStyle
};
