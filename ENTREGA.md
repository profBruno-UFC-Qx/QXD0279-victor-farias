# :package: Entrega Final

## :computer: Como executar o projeto

### Pré-requisitos
- **Node.js** `>= 22.12` (recomendado Node 22 ou 24)
- **Yarn** (usado no backend)
- **pnpm** (usado no frontend)

### 1. Backend (API REST — porta `3000`)

```bash
cd backend
yarn install
yarn seed   # opcional: popula usuários de teste, categorias, tags, pratos e cardápios
yarn dev    # inicia a API em http://127.0.0.1:3000 e Swagger em http://127.0.0.1:3000/docs (o seed também roda automaticamente na inicialização se o banco estiver vazio)
```

Para executar os testes automatizados do backend:

```bash
cd backend
yarn test
```

### 2. Frontend (Quasar SPA)

Em outro terminal:

```bash
cd frontend
pnpm install
pnpm dev    # inicia o servidor de desenvolvimento (por padrão em http://localhost:9000)
```

Para verificar lint, tipagem e build de produção do frontend:

```bash
cd frontend
pnpm lint:check
pnpm typecheck
pnpm build
```

## :key: Credenciais de acesso para teste

Ao iniciar o backend (ou executar `yarn seed`), o banco SQLite é populado automaticamente com os seguintes usuários:

| Papel (`role`) | Usuário (`username`) | Senha | Permissões principais |
| --- | --- | --- | --- |
| **Visitante (não logado)** | — | — | Acesso livre à Área Pública (`/`) com cardápios, busca de pratos por nome/tag e visualização pública do cardápio (`/menu/:id`). |
| **Administrador (`admin`)** | `admin` | `admin123` | Acesso total ao sistema: CRUD de usuários, exclusão de cardápios e gestão completa de cardápios (com suas categorias e estilos), pratos e tags. |
| **Moderador (`moderator`)** | `moderador` | `mod123` | Gestão e reordenação de cardápios (com suas categorias e estilos), pratos e tags (sem acesso a `/users` e sem permissão para excluir cardápios). |
| **Cozinha (`kitchen`)** | `cozinha` | `cozinha123` | Criação e edição de pratos (`menuItems`) e tags (sem permissão para excluir itens ou gerenciar usuários e cardápios). |

## :robot: Uso de ferramentas de Inteligência Artificial

Utilizei ferramentas de IA de forma pontual para agilizar tarefas repetitivas e tirar dúvidas técnicas — principalmente na criação do script de seed para popular o banco de dados, na elaboração da documentação Swagger da API e na revisão de ajustes de tipagem (TypeScript/Zod) e testes.

## :construction: Maiores dificuldades encontradas

- Modelar e manter consistentes os relacionamentos no TypeORM com SQLite (`Menu` ↔ `MenuToMenuItem` ↔ `MenuItem`, `Category`, `Tag` e `MenuStyle`), incluindo exclusão em cascata (`onDelete: "CASCADE"` / `"SET NULL"`) e reordenação transacional de categorias e itens.
- Adequar a validação de `req.query` com Zod v4 no Express 5 (onde `req.query` é uma propriedade somente leitura) e atender às regras estritas do TypeScript (`exactOptionalPropertyTypes: true`).
- Integrar a autenticação JWT baseada em papéis (`role`) entre backend, store Pinia (`auth.ts`), guards do Vue Router e menu dinâmico do Quasar mantendo a Área Pública (`/`) e a visualização do cardápio (`/menu/:id`) acessíveis sem login.

## :warning: Limitações conhecidas

Algumas funcionalidades previstas originalmente na proposta ampliada ([PROPOSTA.md](PROPOSTA.md)) não foram implementadas nesta entrega:

- Módulo de **Receitas**, **Ingredientes** e cálculo automático de **margem de lucro**.
- Upload/exibição de imagens de pratos e seleção de fontes personalizadas em `MenuStyle` (atualmente suporta personalização de cores primária e secundária).
- Controle individual de habilitar/desabilitar itens dentro de um cardápio.
- Geração/impressão de **QR Code** e modo dedicado de impressão em alta resolução.

<!-- kit:fim-secoes-genericas -->

## :desktop_computer: Tecnologias e frameworks utilizados

**Frontend:**
- Vue 3 (Composition API) + TypeScript
- Quasar Framework v2 (`@quasar/app-vite` + Vite)
- Pinia (gerenciamento de estado global de autenticação em `src/stores/auth.ts`)
- Vue Router 5 (com Navigation Guards por autenticação e papel)
- Sass / SCSS
- Oxlint e Oxfmt (lint e formatação)

**Backend:**
- Node.js + TypeScript
- Express 5 + CORS
- TypeORM + SQLite (`better-sqlite3`)
- Zod v4 (validação de `body` e `query`)
- JSON Web Token (`jsonwebtoken`) + `bcrypt` (autenticação e autorização RBAC)
- Swagger UI (`swagger-ui-express` + especificação OpenAPI 3.0 em `/docs` e `/docs.json`)
- Jest + Supertest + SWC (testes automatizados de integração)
- Oxfmt (formatação)

## :shipit: Operações implementadas para cada entidade da aplicação

| Entidade | Criação | Leitura | Atualização | Remoção |
| --- | :---: | :---: | :---: | :---: |
| `User` | X | X | X | X |
| `Menu` | X | X | X | X |
| `MenuItem` | X | X | X | X |
| `MenuToMenuItem` (itens do cardápio) | X | X | X (preço, categoria e reordenação) | X |
| `Category` | X | X | X | X |
| `Tag` | X | X | X | X |
| `MenuStyle` | X | X | X | X |

## :neckbeard: Rotas da API REST utilizadas

| Método HTTP | URL | Acesso |
| --- | --- | --- |
| `GET` | `/docs` | Público (Swagger UI) |
| `GET` | `/docs.json` | Público (OpenAPI 3.0 JSON) |
| `POST` | `/token` | Público (login JWT) |
| `GET` | `/users` | `admin` |
| `GET` | `/users/:id` | `admin` |
| `POST` | `/users` | `admin` |
| `PUT` | `/users/:id` | `admin` |
| `PATCH` | `/users/:id` | `admin` |
| `DELETE` | `/users/:id` | `admin` |
| `GET` | `/menus` | Público |
| `GET` | `/menus/:id` | Público |
| `POST` | `/menus` | `admin`, `moderator` |
| `PUT` | `/menus/:id` | `admin`, `moderator` |
| `PATCH` | `/menus/:id` | `admin`, `moderator` |
| `PATCH` | `/menus/:id/reorder` | `admin`, `moderator` |
| `DELETE` | `/menus/:id` | `admin` |
| `POST` | `/menus/:id/items` | `admin`, `moderator` |
| `GET` | `/menus/:menuId/items/:itemId` | Público |
| `PATCH` | `/menus/:menuId/items/:itemId` | `admin`, `moderator` |
| `DELETE` | `/menus/:menuId/items/:itemId` | `admin`, `moderator` |
| `GET` | `/menuItems` (suporta `?name=`, `?search=`, `?tagId=`, `?limit=`, `?skip=`) | Público |
| `GET` | `/menuItems/:id` | Público |
| `POST` | `/menuItems` | `admin`, `moderator`, `kitchen` |
| `PUT` | `/menuItems/:id` | `admin`, `moderator`, `kitchen` |
| `PATCH` | `/menuItems/:id` | `admin`, `moderator`, `kitchen` |
| `DELETE` | `/menuItems/:id` | `admin`, `moderator` |
| `GET` | `/categories` (suporta `?menuId=`) | Público |
| `GET` | `/categories/:id` | Público |
| `POST` | `/categories` | `admin`, `moderator` |
| `PUT` | `/categories/:id` | `admin`, `moderator` |
| `PATCH` | `/categories/:id` | `admin`, `moderator` |
| `PATCH` | `/categories/reorder` | `admin`, `moderator` |
| `DELETE` | `/categories/:id` | `admin`, `moderator` |
| `GET` | `/tags` | Público |
| `GET` | `/tags/:id` | Público |
| `POST` | `/tags` | `admin`, `moderator`, `kitchen` |
| `PUT` | `/tags/:id` | `admin`, `moderator`, `kitchen` |
| `PATCH` | `/tags/:id` | `admin`, `moderator`, `kitchen` |
| `DELETE` | `/tags/:id` | `admin`, `moderator` |
| `GET` | `/menuStyles` | Público |
| `GET` | `/menuStyles/:id` | Público |
| `POST` | `/menuStyles` | `admin`, `moderator` |
| `PUT` | `/menuStyles/:id` | `admin`, `moderator` |
| `PATCH` | `/menuStyles/:id` | `admin`, `moderator` |
| `DELETE` | `/menuStyles/:id` | `admin`, `moderator` |
