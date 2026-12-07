import request from "supertest"
import app from "../src/app.ts"
import { AppDataSource } from "../src/database/data-source.ts"
import { MenuItem } from "../src/database/entities/menuItem.ts"
import { getAuthHeader } from "./helpers/auth.ts"

const adminAuth = getAuthHeader("admin")

async function getMenuItem() {
    const repo = AppDataSource.getRepository(MenuItem)
    const menuItem = new MenuItem()
    menuItem.name = "test"
    menuItem.description = "test"
    menuItem.price = 2

    return await repo.save(menuItem)
}

beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize()
    }
})

afterEach(async () => {
    const entities = AppDataSource.entityMetadatas

    await AppDataSource.query(`PRAGMA foreign_keys = OFF`)

    for (const entity of entities) {
        const repository = AppDataSource.getRepository(entity.name)
        await repository.clear()
    }

    await AppDataSource.query(`PRAGMA foreign_keys = ON`)
    await AppDataSource.query(`DELETE FROM sqlite_sequence;`)
})

describe("GET /", function () {
    it("opa mundo", async function () {
        const response = await request(app).get("/")

        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.status).toEqual(200)
        expect(response.body.message).toEqual("opa mundo")
    })

    it("serves Swagger OpenAPI spec at /docs.json and UI at /docs/", async function () {
        const specRes = await request(app).get("/docs.json")
        expect(specRes.status).toEqual(200)
        expect(specRes.body.openapi).toEqual("3.0.3")
        expect(specRes.body.paths["/menus"]).toBeDefined()
        expect(specRes.body.paths["/token"]).toBeDefined()

        const uiRes = await request(app).get("/docs/")
        expect(uiRes.status).toEqual(200)
        expect(uiRes.headers["content-type"]).toMatch(/html/)
    })
})

describe("GET /users", function () {
    it("test 0", async function () {
        const response = await request(app).get("/users").set("Authorization", adminAuth)

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({ users: [] })
    })

    it("creates user with email", async function () {
        const response = await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Joao",
            lastName: "Silva",
            email: "joao@example.com",
            username: "joao",
            password: "123",
        })

        expect(response.status).toEqual(201)
        expect(response.body).toEqual({
            id: 1,
            firstName: "Joao",
            lastName: "Silva",
            email: "joao@example.com",
            username: "joao",
            role: "moderator",
        })
    })

    it("creates user with explicit role", async function () {
        const response = await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Maria",
            lastName: "Chef",
            email: "maria@example.com",
            username: "maria",
            password: "123",
            role: "kitchen",
        })

        expect(response.status).toEqual(201)
        expect(response.body.role).toEqual("kitchen")
    })

    it("returns 400 when user role is invalid", async function () {
        const response = await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Carlos",
            lastName: "Souza",
            email: "carlos@example.com",
            username: "carlos",
            password: "123",
            role: "superhero",
        })

        expect(response.status).toEqual(400)
        expect(response.body.message).toEqual("Validation failed")
    })

    it("returns 400 when user email is invalid", async function () {
        const response = await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Joao",
            lastName: "Silva",
            email: "email-invalido",
            username: "joao",
            password: "123",
        })

        expect(response.status).toEqual(400)
        expect(response.body.message).toEqual("Validation failed")
    })

    it("filters users by name/username/email using LIKE", async function () {
        await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Ana",
            lastName: "Costa",
            email: "ana@example.com",
            username: "anacosta",
            password: "123",
        })
        await request(app).post("/users").set("Authorization", adminAuth).send({
            firstName: "Pedro",
            lastName: "Lima",
            email: "pedro@example.com",
            username: "pedrolima",
            password: "123",
        })

        const response = await request(app).get("/users?name=costa").set("Authorization", adminAuth)

        expect(response.status).toEqual(200)
        expect(response.body.users).toHaveLength(1)
        expect(response.body.users[0].username).toEqual("anacosta")
    })
})

describe("GET /menuItems", function () {
    it("test 0", async function () {
        const response = await request(app).get("/menuItems")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({ menuItems: [] })
    })

    it("filters menuItems by name (case-insensitive substring)", async function () {
        const repo = AppDataSource.getRepository(MenuItem)
        await repo.save([
            { name: "Pizza Margherita", description: "Clássica", price: 45 },
            { name: "Hambúrguer Artesanal", description: "Carne 180g", price: 32 },
            { name: "Pizza Calabresa", description: "Tradicional", price: 42 },
        ])

        const response = await request(app).get("/menuItems?name=pizza")

        expect(response.status).toEqual(200)
        expect(response.body.menuItems).toHaveLength(2)
        expect(response.body.menuItems.map((item: MenuItem) => item.name)).toEqual([
            "Pizza Margherita",
            "Pizza Calabresa",
        ])

        const searchAliasResponse = await request(app).get("/menuItems?search=calabresa")
        expect(searchAliasResponse.status).toEqual(200)
        expect(searchAliasResponse.body.menuItems).toHaveLength(1)
        expect(searchAliasResponse.body.menuItems[0].name).toEqual("Pizza Calabresa")
    })

    it("filters menuItems by tagId", async function () {
        const tagRes = await request(app)
            .post("/tags")
            .set("Authorization", adminAuth)
            .send({ name: "Vegetariano" })
        expect(tagRes.status).toEqual(201)

        await request(app)
            .post("/menuItems")
            .set("Authorization", adminAuth)
            .send({
                name: "Salada Caesar",
                description: "Folhas frescas",
                price: 25,
                tags: [tagRes.body.id],
            })
        await request(app).post("/menuItems").set("Authorization", adminAuth).send({
            name: "Picanha na Brasa",
            description: "Corte nobre",
            price: 75,
        })

        const filtered = await request(app).get(`/menuItems?tagId=${tagRes.body.id}`)
        expect(filtered.status).toEqual(200)
        expect(filtered.body.menuItems).toHaveLength(1)
        expect(filtered.body.menuItems[0].name).toEqual("Salada Caesar")
    })

    it("returns 400 when query params are invalid", async function () {
        const response = await request(app).get("/menuItems?limit=abc")

        expect(response.status).toEqual(400)
        expect(response.body.message).toEqual("Validation failed")
    })
})

describe("POST /menuItems", function () {
    it("test 0", async function () {
        const response = await request(app)
            .post("/menuItems")
            .set("Authorization", adminAuth)
            .send({
                name: "test",
                description: "test",
                price: 2,
            })

        expect(response.status).toEqual(201)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
            description: "test",
            price: 2,
        })
    })

    it("test getById", async function () {
        await getMenuItem()

        const response = await request(app).get("/menuItems/1")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
            description: "test",
            price: 2,
            tags: [],
        })
    })

    it("test 1", async function () {
        await getMenuItem()

        const response = await request(app).get("/menuItems")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            menuItems: [
                {
                    id: 1,
                    name: "test",
                    description: "test",
                    price: 2,
                    tags: [],
                },
            ],
        })
    })

    it("test 2", async function () {
        await getMenuItem()
        await request(app).delete("/menuItems/1").set("Authorization", adminAuth)
        const response = await request(app).get("/menuItems")

        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            menuItems: [],
        })
    })
})

describe("PATCH /menuItems/:id", function () {
    it("test 0", async function () {
        await getMenuItem()
        const response = await request(app)
            .patch("/menuItems/1")
            .set("Authorization", adminAuth)
            .send({ price: 5 })
        const responseGet = await request(app).get("/menuItems/1")

        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
            description: "test",
            price: 5,
            tags: [],
        })

        expect(responseGet.status).toEqual(200)
        expect(responseGet.header["content-type"]).toMatch(/json/)
        expect(responseGet.body).toEqual({
            id: 1,
            name: "test",
            description: "test",
            price: 5,
            tags: [],
        })
    })
})
