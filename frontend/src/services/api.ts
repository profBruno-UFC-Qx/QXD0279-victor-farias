export const API_BASE_URL = "http://localhost:3000";

export const API_ENDPOINTS = {
  token: "/token",
  users: {
    base: "/users",
    byId(id: number | string) {
      return `/users/${id}`;
    }
  },
  menuItems: {
    base: "/menuItems",
    byId(id: number | string) {
      return `/menuItems/${id}`;
    }
  },
  menus: {
    base: "/menus",
    byId(id: number | string) {
      return `/menus/${id}`;
    },
    reorder(menuId: number | string) {
      return `/menus/${menuId}/reorder`;
    },
    items(menuId: number | string) {
      return `/menus/${menuId}/items`;
    },
    itemById(menuId: number | string, itemId: number | string) {
      return `/menus/${menuId}/items/${itemId}`;
    }
  },
  tags: {
    base: "/tags",
    byId(id: number | string) {
      return `/tags/${id}`;
    }
  },
  categories: {
    base: "/categories",
    reorder: "/categories/reorder",
    byId(id: number | string) {
      return `/categories/${id}`;
    }
  },
  menuStyles: {
    base: "/menuStyles",
    byId(id: number | string) {
      return `/menuStyles/${id}`;
    }
  }
} as const;

export function getAuthToken(): string | null {
  return localStorage.getItem("token");
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  errorMessage?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    body,
    errorMessage = "Erro na requisição",
    headers,
    ...rest
  } = options;
  const token = getAuthToken();

  const requestHeaders: Record<string, string> = {};

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (headers) {
    Object.assign(requestHeaders, headers);
  }

  const requestInit: RequestInit = {
    ...rest,
    headers: requestHeaders
  };

  if (body !== undefined) {
    requestInit.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, requestInit);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
