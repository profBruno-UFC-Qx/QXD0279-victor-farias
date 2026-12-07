import { API_ENDPOINTS, apiRequest } from "./api";

export interface Category {
  id: number;
  name: string;
  position: number;
}

export interface CategoryPayload {
  name: string;
  menuId?: number | null;
}

export interface CategoriesQuery {
  limit?: number;
  skip?: number;
  menuId?: number;
}

interface CategoriesResponse {
  categories?: Category[];
}

function buildQueryString(query?: CategoriesQuery): string {
  const params = new URLSearchParams();

  if (query?.limit !== undefined) {
    params.set("limit", String(query.limit));
  }

  if (query?.skip !== undefined) {
    params.set("skip", String(query.skip));
  }

  if (query?.menuId !== undefined) {
    params.set("menuId", String(query.menuId));
  }

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export async function getCategories(
  query?: CategoriesQuery
): Promise<Category[]> {
  const endpoint = `${API_ENDPOINTS.categories.base}${buildQueryString(query)}`;
  const data = await apiRequest<CategoriesResponse | Category[]>(endpoint, {
    method: "GET",
    errorMessage: "Erro ao buscar categorias"
  });

  if (Array.isArray(data)) {
    return data;
  }

  return data.categories ?? [];
}

export async function getCategoryById(id: number): Promise<Category> {
  return await apiRequest<Category>(API_ENDPOINTS.categories.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar categoria"
  });
}

export async function createCategory(
  payload: CategoryPayload
): Promise<Category> {
  return await apiRequest<Category>(API_ENDPOINTS.categories.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar categoria"
  });
}

export async function updateCategory(
  id: number,
  payload: CategoryPayload
): Promise<Category> {
  return await apiRequest<Category>(API_ENDPOINTS.categories.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao editar categoria"
  });
}

export async function deleteCategory(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.categories.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir categoria"
  });
}

export async function reorderCategories(
  categoryIds: number[]
): Promise<Category[]> {
  const data = await apiRequest<CategoriesResponse | Category[]>(
    API_ENDPOINTS.categories.reorder,
    {
      method: "PATCH",
      body: { categoryIds },
      errorMessage: "Erro ao reordenar categorias"
    }
  );

  if (Array.isArray(data)) {
    return data;
  }

  return data.categories ?? [];
}

export const categoryService = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories
};
