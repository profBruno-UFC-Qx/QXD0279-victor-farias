import { API_ENDPOINTS, apiRequest } from "./api";

export interface Tag {
  id: number;
  name: string;
}

export interface TagPayload {
  name: string;
}

export interface TagsQuery {
  limit?: number;
  skip?: number;
  name?: string;
}

interface TagsResponse {
  tags?: Tag[];
}

function buildQueryString(query?: TagsQuery): string {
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

export async function getTags(query?: TagsQuery): Promise<Tag[]> {
  const endpoint = `${API_ENDPOINTS.tags.base}${buildQueryString(query)}`;
  const data = await apiRequest<TagsResponse | Tag[]>(endpoint, {
    method: "GET",
    errorMessage: "Erro ao buscar tags"
  });

  if (Array.isArray(data)) {
    return data;
  }

  return data.tags ?? [];
}

export async function getTagById(id: number): Promise<Tag> {
  return await apiRequest<Tag>(API_ENDPOINTS.tags.byId(id), {
    method: "GET",
    errorMessage: "Erro ao buscar tag"
  });
}

export async function createTag(payload: TagPayload): Promise<Tag> {
  return await apiRequest<Tag>(API_ENDPOINTS.tags.base, {
    method: "POST",
    body: payload,
    errorMessage: "Erro ao criar tag"
  });
}

export async function updateTag(id: number, payload: TagPayload): Promise<Tag> {
  return await apiRequest<Tag>(API_ENDPOINTS.tags.byId(id), {
    method: "PUT",
    body: payload,
    errorMessage: "Erro ao editar tag"
  });
}

export async function patchTag(
  id: number,
  payload: Partial<TagPayload>
): Promise<Tag> {
  return await apiRequest<Tag>(API_ENDPOINTS.tags.byId(id), {
    method: "PATCH",
    body: payload,
    errorMessage: "Erro ao atualizar tag"
  });
}

export async function deleteTag(id: number): Promise<void> {
  await apiRequest<{ message: string }>(API_ENDPOINTS.tags.byId(id), {
    method: "DELETE",
    errorMessage: "Erro ao excluir tag"
  });
}

export const tagService = {
  getTags,
  getTagById,
  createTag,
  updateTag,
  patchTag,
  deleteTag
};
