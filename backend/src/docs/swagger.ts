const bearerSecurity = [{ bearerAuth: [] }]

const paginationParams = [
    {
        name: "limit",
        in: "query",
        schema: { type: "integer", minimum: 1 },
        description: "Quantidade máxima de registros retornados",
    },
    {
        name: "skip",
        in: "query",
        schema: { type: "integer", minimum: 0 },
        description: "Quantidade de registros a pular (paginação)",
    },
]

const searchParams = [
    {
        name: "name",
        in: "query",
        schema: { type: "string" },
        description: "Busca parcial por texto (LIKE)",
    },
    {
        name: "search",
        in: "query",
        schema: { type: "string" },
        description: "Alias para o parâmetro `name`",
    },
]

const idPathParam = {
    name: "id",
    in: "path",
    required: true,
    schema: { type: "integer", minimum: 1 },
}

const jsonContent = (schemaRef: string) => ({
    "application/json": {
        schema: { $ref: `#/components/schemas/${schemaRef}` },
    },
})

const authErrorResponses = {
    "401": {
        description: "Token não fornecido, inválido ou expirado",
        content: jsonContent("ErrorResponse"),
    },
    "403": {
        description: "Usuário autenticado sem permissão para esta operação",
        content: jsonContent("ErrorResponse"),
    },
}

const validationErrorResponse = {
    "400": {
        description: "Erro de validação (Zod)",
        content: jsonContent("ValidationErrorResponse"),
    },
}

const notFoundResponse = {
    "404": {
        description: "Recurso não encontrado",
        content: jsonContent("ErrorResponse"),
    },
}

export const swaggerDocument = {
    openapi: "3.0.3",
    info: {
        title: "Sistema de Cardápio Inteligente — API REST",
        version: "1.0.0",
        description:
            "API REST para gestão de cardápios, categorias por cardápio, estilos, pratos, tags e usuários com autenticação JWT e controle de acesso por papel (`admin`, `moderator`, `kitchen`).\n\n" +
            "**Credenciais de teste (seed):**\n" +
            "- `admin` / `admin123` (Administrador)\n" +
            "- `moderador` / `mod123` (Moderador)\n" +
            "- `cozinha` / `cozinha123` (Cozinha)\n\n" +
            "Use `POST /token` para obter o JWT e clique em **Authorize** para testar rotas protegidas.",
    },
    servers: [
        { url: "http://127.0.0.1:3000", description: "Desenvolvimento local" },
        { url: "http://localhost:3000", description: "Localhost" },
    ],
    tags: [
        { name: "Auth", description: "Autenticação JWT" },
        { name: "Users", description: "Gestão de usuários (somente admin)" },
        { name: "Menus", description: "Cardápios, itens do cardápio e reordenação" },
        { name: "MenuItems", description: "Pratos e filtros por nome/tag" },
        { name: "Categories", description: "Categorias por cardápio e reordenação" },
        { name: "Tags", description: "Tags dos pratos" },
        { name: "MenuStyles", description: "Estilos visuais (cores) dos cardápios" },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
                description: "Informe apenas o token JWT retornado por POST /token",
            },
        },
        schemas: {
            ErrorResponse: {
                type: "object",
                properties: {
                    message: { type: "string", example: "Acesso negado" },
                },
            },
            ValidationErrorResponse: {
                type: "object",
                properties: {
                    message: { type: "string", example: "Validation failed" },
                    errors: {
                        type: "array",
                        items: { type: "object" },
                    },
                },
            },
            TokenRequest: {
                type: "object",
                required: ["username", "password"],
                properties: {
                    username: { type: "string", example: "admin" },
                    password: { type: "string", example: "admin123" },
                },
            },
            TokenResponse: {
                type: "object",
                properties: {
                    token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                },
            },
            UserRole: {
                type: "string",
                enum: ["admin", "kitchen", "moderator"],
            },
            User: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    firstName: { type: "string", example: "Admin" },
                    lastName: { type: "string", example: "Sistema" },
                    email: { type: "string", format: "email", example: "admin@restaurante.com" },
                    username: { type: "string", example: "admin" },
                    role: { $ref: "#/components/schemas/UserRole" },
                },
            },
            CreateUserRequest: {
                type: "object",
                required: ["firstName", "lastName", "email", "username", "password"],
                properties: {
                    firstName: { type: "string", example: "Maria" },
                    lastName: { type: "string", example: "Silva" },
                    email: { type: "string", format: "email", example: "maria@restaurante.com" },
                    username: { type: "string", example: "maria" },
                    password: { type: "string", example: "senha123" },
                    role: { $ref: "#/components/schemas/UserRole" },
                },
            },
            UpdateUserRequest: {
                type: "object",
                properties: {
                    firstName: { type: "string" },
                    lastName: { type: "string" },
                    email: { type: "string", format: "email" },
                    username: { type: "string" },
                    password: { type: "string" },
                    role: { $ref: "#/components/schemas/UserRole" },
                },
            },
            Tag: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    name: { type: "string", example: "Vegetariano" },
                },
            },
            TagRequest: {
                type: "object",
                required: ["name"],
                properties: {
                    name: { type: "string", example: "Sem Glúten" },
                },
            },
            MenuStyle: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    primaryColor: { type: "string", example: "#1e293b" },
                    secondaryColor: { type: "string", example: "#0f766e" },
                },
            },
            MenuStyleRequest: {
                type: "object",
                required: ["primaryColor", "secondaryColor"],
                properties: {
                    primaryColor: { type: "string", example: "#1e293b" },
                    secondaryColor: { type: "string", example: "#0f766e" },
                },
            },
            Category: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    name: { type: "string", example: "Entradas" },
                    position: { type: "integer", example: 0 },
                },
            },
            CreateCategoryRequest: {
                type: "object",
                required: ["name"],
                properties: {
                    name: { type: "string", example: "Pratos Principais" },
                    position: { type: "integer", minimum: 0, example: 1 },
                    menuId: { type: "integer", nullable: true, example: 1 },
                },
            },
            UpdateCategoryRequest: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    position: { type: "integer", minimum: 0 },
                    menuId: { type: "integer", nullable: true },
                },
            },
            ReorderCategoriesRequest: {
                type: "object",
                required: ["categoryIds"],
                properties: {
                    categoryIds: {
                        type: "array",
                        items: { type: "integer" },
                        example: [2, 1, 3],
                    },
                },
            },
            MenuItem: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    name: { type: "string", example: "Risoto de Cogumelos" },
                    description: {
                        type: "string",
                        example: "Arroz arbóreo cremoso com mix de cogumelos frescos.",
                    },
                    price: { type: "number", example: 62 },
                    tags: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Tag" },
                    },
                },
            },
            CreateMenuItemRequest: {
                type: "object",
                required: ["name", "description", "price"],
                properties: {
                    name: { type: "string", example: "Bruschetta Italiana" },
                    description: { type: "string", example: "Pão italiano com tomate confit." },
                    price: { type: "number", minimum: 0, example: 26 },
                    tags: {
                        type: "array",
                        items: { type: "integer" },
                        example: [1, 4],
                    },
                },
            },
            UpdateMenuItemRequest: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    price: { type: "number", minimum: 0 },
                    tags: {
                        type: "array",
                        items: { type: "integer" },
                    },
                },
            },
            MenuToMenuItem: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    price: { type: "number", example: 62 },
                    position: { type: "integer", example: 0 },
                    menuItem: { $ref: "#/components/schemas/MenuItem" },
                    category: {
                        allOf: [{ $ref: "#/components/schemas/Category" }],
                        nullable: true,
                    },
                },
            },
            Menu: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    name: { type: "string", example: "Cardápio de Almoço" },
                    menu_date: { type: "string", example: "2026-12-06" },
                    menuStyle: {
                        allOf: [{ $ref: "#/components/schemas/MenuStyle" }],
                        nullable: true,
                    },
                    categories: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Category" },
                    },
                    menuToMenuItems: {
                        type: "array",
                        items: { $ref: "#/components/schemas/MenuToMenuItem" },
                    },
                },
            },
            CreateMenuRequest: {
                type: "object",
                required: ["name", "menu_date"],
                properties: {
                    name: { type: "string", example: "Cardápio de Almoço" },
                    menu_date: { type: "string", example: "2026-12-06" },
                    menuStyleId: { type: "integer", nullable: true, example: 1 },
                },
            },
            UpdateMenuRequest: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    menu_date: { type: "string" },
                    menuStyleId: { type: "integer", nullable: true },
                },
            },
            AddMenuItemsRequest: {
                type: "object",
                required: ["menuItems"],
                properties: {
                    menuItems: {
                        type: "array",
                        minItems: 1,
                        items: {
                            type: "object",
                            required: ["id", "price"],
                            properties: {
                                id: { type: "integer", example: 1 },
                                price: { type: "number", minimum: 0, example: 28.5 },
                                categoryId: { type: "integer", nullable: true, example: 1 },
                            },
                        },
                    },
                },
            },
            UpdateMenuItemInMenuRequest: {
                type: "object",
                properties: {
                    price: { type: "number", minimum: 0, example: 30 },
                    categoryId: { type: "integer", nullable: true, example: 2 },
                },
            },
            ReorderMenuItemsRequest: {
                type: "object",
                required: ["itemIds"],
                properties: {
                    itemIds: {
                        type: "array",
                        items: { type: "integer" },
                        example: [3, 1, 2],
                    },
                },
            },
        },
    },
    paths: {
        "/token": {
            post: {
                tags: ["Auth"],
                summary: "Autenticar usuário e gerar JWT",
                description: "Rota pública. Retorna um JWT contendo `id`, `username` e `role`.",
                requestBody: {
                    required: true,
                    content: jsonContent("TokenRequest"),
                },
                responses: {
                    "200": {
                        description: "Token gerado com sucesso",
                        content: jsonContent("TokenResponse"),
                    },
                    ...validationErrorResponse,
                    "401": {
                        description: "Usuário ou senha inválidos",
                        content: jsonContent("ErrorResponse"),
                    },
                },
            },
        },

        "/users": {
            get: {
                tags: ["Users"],
                summary: "Listar usuários",
                description:
                    "Requer papel `admin`. Suporta busca por nome, username ou e-mail (`?name=`).",
                security: bearerSecurity,
                parameters: [...paginationParams, ...searchParams],
                responses: {
                    "200": {
                        description: "Lista de usuários",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        users: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/User" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    ...authErrorResponses,
                },
            },
            post: {
                tags: ["Users"],
                summary: "Criar usuário",
                description: "Requer papel `admin`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("CreateUserRequest"),
                },
                responses: {
                    "201": {
                        description: "Usuário criado",
                        content: jsonContent("User"),
                    },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/users/{id}": {
            get: {
                tags: ["Users"],
                summary: "Buscar usuário por ID",
                description: "Requer papel `admin`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Usuário encontrado", content: jsonContent("User") },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["Users"],
                summary: "Substituir usuário por ID",
                description: "Requer papel `admin`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("CreateUserRequest"),
                },
                responses: {
                    "200": { description: "Usuário atualizado", content: jsonContent("User") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["Users"],
                summary: "Atualizar parcialmente usuário por ID",
                description: "Requer papel `admin`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("UpdateUserRequest"),
                },
                responses: {
                    "200": { description: "Usuário atualizado", content: jsonContent("User") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["Users"],
                summary: "Remover usuário por ID",
                description: "Requer papel `admin`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Usuário removido" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },

        "/menus": {
            get: {
                tags: ["Menus"],
                summary: "Listar cardápios",
                description:
                    "Rota pública. Retorna cardápios com itens, categorias e estilo. Suporta busca por nome (`?name=`).",
                parameters: [...paginationParams, ...searchParams],
                responses: {
                    "200": {
                        description: "Lista de cardápios",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        menus: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/Menu" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ["Menus"],
                summary: "Criar cardápio",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("CreateMenuRequest"),
                },
                responses: {
                    "201": { description: "Cardápio criado", content: jsonContent("Menu") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/menus/{id}": {
            get: {
                tags: ["Menus"],
                summary: "Buscar cardápio por ID",
                description: "Rota pública.",
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Cardápio encontrado", content: jsonContent("Menu") },
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["Menus"],
                summary: "Substituir cardápio por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("CreateMenuRequest"),
                },
                responses: {
                    "200": { description: "Cardápio atualizado", content: jsonContent("Menu") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["Menus"],
                summary: "Atualizar parcialmente cardápio por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("UpdateMenuRequest"),
                },
                responses: {
                    "200": { description: "Cardápio atualizado", content: jsonContent("Menu") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["Menus"],
                summary: "Excluir cardápio por ID",
                description: "Rota restrita: requer papel `admin`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Cardápio excluído" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },
        "/menus/{id}/reorder": {
            patch: {
                tags: ["Menus"],
                summary: "Reordenar itens de um cardápio",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("ReorderMenuItemsRequest"),
                },
                responses: {
                    "200": { description: "Cardápio reordenado", content: jsonContent("Menu") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },
        "/menus/{id}/items": {
            post: {
                tags: ["Menus"],
                summary: "Adicionar itens a um cardápio",
                description:
                    "Requer papel `admin` ou `moderator`. Permite definir preço e categoria específicos do item neste cardápio.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("AddMenuItemsRequest"),
                },
                responses: {
                    "201": {
                        description: "Itens vinculados ao cardápio",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "array",
                                    items: { $ref: "#/components/schemas/MenuToMenuItem" },
                                },
                            },
                        },
                    },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },
        "/menus/{menuId}/items/{itemId}": {
            get: {
                tags: ["Menus"],
                summary: "Consultar itens de um cardápio",
                description: "Rota pública.",
                parameters: [
                    { name: "menuId", in: "path", required: true, schema: { type: "integer" } },
                    { name: "itemId", in: "path", required: true, schema: { type: "integer" } },
                ],
                responses: {
                    "200": { description: "Dados retornados" },
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["Menus"],
                summary: "Atualizar preço ou categoria de um item no cardápio",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [
                    { name: "menuId", in: "path", required: true, schema: { type: "integer" } },
                    { name: "itemId", in: "path", required: true, schema: { type: "integer" } },
                ],
                requestBody: {
                    required: true,
                    content: jsonContent("UpdateMenuItemInMenuRequest"),
                },
                responses: {
                    "200": {
                        description: "Item no cardápio atualizado",
                        content: jsonContent("MenuToMenuItem"),
                    },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["Menus"],
                summary: "Remover item de um cardápio",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [
                    { name: "menuId", in: "path", required: true, schema: { type: "integer" } },
                    { name: "itemId", in: "path", required: true, schema: { type: "integer" } },
                ],
                responses: {
                    "200": { description: "Item removido do cardápio" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },

        "/menuItems": {
            get: {
                tags: ["MenuItems"],
                summary: "Listar e filtrar pratos",
                description:
                    "Rota pública. Suporta busca por nome (`name`/`search`), filtro por tag (`tagId`) e paginação (`limit`, `skip`), validados com Zod.",
                parameters: [
                    ...paginationParams,
                    {
                        name: "name",
                        in: "query",
                        schema: { type: "string" },
                        description: "Busca parcial por nome do prato (case-insensitive)",
                    },
                    {
                        name: "search",
                        in: "query",
                        schema: { type: "string" },
                        description: "Alias para o parâmetro `name`",
                    },
                    {
                        name: "tagId",
                        in: "query",
                        schema: { type: "integer", minimum: 1 },
                        description: "Filtra pratos que possuem a tag informada",
                    },
                ],
                responses: {
                    "200": {
                        description: "Lista de pratos",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        menuItems: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/MenuItem" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    ...validationErrorResponse,
                },
            },
            post: {
                tags: ["MenuItems"],
                summary: "Criar prato",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("CreateMenuItemRequest"),
                },
                responses: {
                    "201": { description: "Prato criado", content: jsonContent("MenuItem") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/menuItems/{id}": {
            get: {
                tags: ["MenuItems"],
                summary: "Buscar prato por ID",
                description: "Rota pública.",
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Prato encontrado", content: jsonContent("MenuItem") },
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["MenuItems"],
                summary: "Substituir prato por ID",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("CreateMenuItemRequest"),
                },
                responses: {
                    "200": { description: "Prato atualizado", content: jsonContent("MenuItem") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["MenuItems"],
                summary: "Atualizar parcialmente prato por ID",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("UpdateMenuItemRequest"),
                },
                responses: {
                    "200": { description: "Prato atualizado", content: jsonContent("MenuItem") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["MenuItems"],
                summary: "Excluir prato por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Prato excluído" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },

        "/categories": {
            get: {
                tags: ["Categories"],
                summary: "Listar categorias",
                description:
                    "Rota pública. Aceita `?menuId=` para filtrar categorias de um cardápio.",
                parameters: [
                    ...paginationParams,
                    {
                        name: "menuId",
                        in: "query",
                        schema: { type: "integer", minimum: 1 },
                        description: "Filtra categorias pertencentes a um cardápio específico",
                    },
                ],
                responses: {
                    "200": {
                        description: "Lista de categorias ordenadas por posição",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        categories: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/Category" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    ...validationErrorResponse,
                },
            },
            post: {
                tags: ["Categories"],
                summary: "Criar categoria",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("CreateCategoryRequest"),
                },
                responses: {
                    "201": { description: "Categoria criada", content: jsonContent("Category") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/categories/reorder": {
            patch: {
                tags: ["Categories"],
                summary: "Reordenar categorias",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("ReorderCategoriesRequest"),
                },
                responses: {
                    "200": { description: "Categorias reordenadas" },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/categories/{id}": {
            get: {
                tags: ["Categories"],
                summary: "Buscar categoria por ID",
                description: "Rota pública.",
                parameters: [idPathParam],
                responses: {
                    "200": {
                        description: "Categoria encontrada",
                        content: jsonContent("Category"),
                    },
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["Categories"],
                summary: "Substituir categoria por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("CreateCategoryRequest"),
                },
                responses: {
                    "200": {
                        description: "Categoria atualizada",
                        content: jsonContent("Category"),
                    },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["Categories"],
                summary: "Atualizar parcialmente categoria por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("UpdateCategoryRequest"),
                },
                responses: {
                    "200": {
                        description: "Categoria atualizada",
                        content: jsonContent("Category"),
                    },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["Categories"],
                summary: "Excluir categoria por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Categoria excluída" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },

        "/tags": {
            get: {
                tags: ["Tags"],
                summary: "Listar tags",
                description: "Rota pública. Suporta busca por nome (`?name=`).",
                parameters: [...paginationParams, ...searchParams],
                responses: {
                    "200": {
                        description: "Lista de tags",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        tags: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/Tag" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ["Tags"],
                summary: "Criar tag",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("TagRequest"),
                },
                responses: {
                    "201": { description: "Tag criada", content: jsonContent("Tag") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/tags/{id}": {
            get: {
                tags: ["Tags"],
                summary: "Buscar tag por ID",
                description: "Rota pública.",
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Tag encontrada", content: jsonContent("Tag") },
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["Tags"],
                summary: "Substituir tag por ID",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("TagRequest"),
                },
                responses: {
                    "200": { description: "Tag atualizada", content: jsonContent("Tag") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["Tags"],
                summary: "Atualizar parcialmente tag por ID",
                description: "Requer papel `admin`, `moderator` ou `kitchen`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("TagRequest"),
                },
                responses: {
                    "200": { description: "Tag atualizada", content: jsonContent("Tag") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["Tags"],
                summary: "Excluir tag por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Tag excluída" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },

        "/menuStyles": {
            get: {
                tags: ["MenuStyles"],
                summary: "Listar estilos de cardápio",
                description: "Rota pública.",
                parameters: paginationParams,
                responses: {
                    "200": {
                        description: "Lista de estilos",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        menuStyles: {
                                            type: "array",
                                            items: { $ref: "#/components/schemas/MenuStyle" },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ["MenuStyles"],
                summary: "Criar estilo de cardápio",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                requestBody: {
                    required: true,
                    content: jsonContent("MenuStyleRequest"),
                },
                responses: {
                    "201": { description: "Estilo criado", content: jsonContent("MenuStyle") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                },
            },
        },
        "/menuStyles/{id}": {
            get: {
                tags: ["MenuStyles"],
                summary: "Buscar estilo de cardápio por ID",
                description: "Rota pública.",
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Estilo encontrado", content: jsonContent("MenuStyle") },
                    ...notFoundResponse,
                },
            },
            put: {
                tags: ["MenuStyles"],
                summary: "Substituir estilo de cardápio por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("MenuStyleRequest"),
                },
                responses: {
                    "200": { description: "Estilo atualizado", content: jsonContent("MenuStyle") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            patch: {
                tags: ["MenuStyles"],
                summary: "Atualizar parcialmente estilo de cardápio por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                requestBody: {
                    required: true,
                    content: jsonContent("MenuStyleRequest"),
                },
                responses: {
                    "200": { description: "Estilo atualizado", content: jsonContent("MenuStyle") },
                    ...validationErrorResponse,
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
            delete: {
                tags: ["MenuStyles"],
                summary: "Excluir estilo de cardápio por ID",
                description: "Requer papel `admin` ou `moderator`.",
                security: bearerSecurity,
                parameters: [idPathParam],
                responses: {
                    "200": { description: "Estilo excluído" },
                    ...authErrorResponses,
                    ...notFoundResponse,
                },
            },
        },
    },
}
