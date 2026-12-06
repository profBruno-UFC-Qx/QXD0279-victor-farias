import request from "supertest"
import app from "../src/app.js"
import { AppDataSource } from "../src/database/data-source.js"
import { Category } from "../src/database/entities/category.js"
import { getAuthHeader } from "./helpers/auth.js"

const adminAuth = getAuthHeader("admin")

async function createCategory(name = "Bebidas", position = 0) {
    const repo = AppDataSource.getRepository(Category)
    const category = new Category()
    category.name = name
    category.position = position

    return await repo.save(category)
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

describe("Categories CRUD", function () {
    it("GET /categories returns empty list initially", async function () {
        const response = await request(app).get("/categories")

        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ categories: [] })
    })

    it("POST /categories creates categories with sequential position", async function () {
        const res1 = await request(app)
            .post("/categories")
            .set("Authorization", adminAuth)
            .send({ name: "Massas" })
        const res2 = await request(app)
            .post("/categories")
            .set("Authorization", adminAuth)
            .send({ name: "Bebidas" })

        expect(res1.status).toEqual(201)
        expect(res1.body).toEqual({ id: 1, name: "Massas", position: 0 })
        expect(res2.status).toEqual(201)
        expect(res2.body).toEqual({ id: 2, name: "Bebidas", position: 1 })
    })

    it("POST /categories returns 400 when name is missing", async function () {
        const response = await request(app)
            .post("/categories")
            .set("Authorization", adminAuth)
            .send({})

        expect(response.status).toEqual(400)
    })

    it("GET /categories/:id returns category with menuItems", async function () {
        await createCategory("Bebidas", 0)

        const response = await request(app).get("/categories/1")

        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ id: 1, name: "Bebidas", position: 0, menuItems: [] })
    })

    it("PATCH /categories/:id updates category name and position", async function () {
        await createCategory("Bebidas", 0)

        const response = await request(app)
            .patch("/categories/1")
            .set("Authorization", adminAuth)
            .send({ name: "Bebidas Geladas", position: 3 })

        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ id: 1, name: "Bebidas Geladas", position: 3 })
    })

    it("DELETE /categories/:id removes category", async function () {
        await createCategory("Sobremesas", 0)

        const delResponse = await request(app)
            .delete("/categories/1")
            .set("Authorization", adminAuth)
        expect(delResponse.status).toEqual(200)

        const getResponse = await request(app).get("/categories/1")
        expect(getResponse.status).toEqual(404)
    })

    it("PATCH /categories/reorder reorders categories and persists order on GET /categories", async function () {
        const c1 = await createCategory("Entradas", 0)
        const c2 = await createCategory("Massas", 1)
        const c3 = await createCategory("Bebidas", 2)

        const reorderRes = await request(app)
            .patch("/categories/reorder")
            .set("Authorization", adminAuth)
            .send({ categoryIds: [c3.id, c1.id, c2.id] })

        expect(reorderRes.status).toEqual(200)
        expect(reorderRes.body.categories.map((c: any) => c.name)).toEqual([
            "Bebidas",
            "Entradas",
            "Massas",
        ])
        expect(reorderRes.body.categories.map((c: any) => c.position)).toEqual([0, 1, 2])

        const getRes = await request(app).get("/categories")
        expect(getRes.status).toEqual(200)
        expect(getRes.body.categories.map((c: any) => c.name)).toEqual([
            "Bebidas",
            "Entradas",
            "Massas",
        ])
    })

    it("PATCH /categories/reorder returns 400 on invalid or duplicate categoryIds", async function () {
        const c1 = await createCategory("Entradas", 0)

        const invalidRes = await request(app)
            .patch("/categories/reorder")
            .set("Authorization", adminAuth)
            .send({ categoryIds: [999] })
        expect(invalidRes.status).toEqual(400)

        const duplicateRes = await request(app)
            .patch("/categories/reorder")
            .set("Authorization", adminAuth)
            .send({ categoryIds: [c1.id, c1.id] })
        expect(duplicateRes.status).toEqual(400)
    })

    it("links MenuItem to Category and filters by categoryId", async function () {
        const bebidas = await createCategory("Bebidas", 0)
        const massas = await createCategory("Massas", 1)

        const item1 = await request(app).post("/menuItems").set("Authorization", adminAuth).send({
            name: "Suco de Laranja",
            description: "Natural",
            price: 12,
            categoryId: bebidas.id,
        })
        expect(item1.status).toEqual(201)

        await request(app).post("/menuItems").set("Authorization", adminAuth).send({
            name: "Lasanha",
            description: "Bolonhesa",
            price: 35,
            categoryId: massas.id,
        })

        const getById = await request(app).get(`/menuItems/${item1.body.id}`)
        expect(getById.status).toEqual(200)
        expect(getById.body.category).toEqual({ id: bebidas.id, name: "Bebidas", position: 0 })

        const filtered = await request(app).get(`/menuItems?categoryId=${massas.id}`)
        expect(filtered.status).toEqual(200)
        expect(filtered.body.menuItems).toHaveLength(1)
        expect(filtered.body.menuItems[0].name).toEqual("Lasanha")
    })
})
