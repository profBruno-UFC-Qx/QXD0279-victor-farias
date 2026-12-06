import request from "supertest"
import app from "../src/app.js"
import { AppDataSource } from "../src/database/data-source.js"
import { getAuthHeader } from "./helpers/auth.js"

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

describe("Route authentication and RBAC", function () {
    const adminAuth = getAuthHeader("admin")
    const moderatorAuth = getAuthHeader("moderator")
    const kitchenAuth = getAuthHeader("kitchen")

    it("restricts /users endpoints to admin only", async function () {
        expect((await request(app).get("/users")).status).toEqual(401)
        expect(
            (await request(app).get("/users").set("Authorization", moderatorAuth)).status,
        ).toEqual(403)
        expect((await request(app).get("/users").set("Authorization", kitchenAuth)).status).toEqual(
            403,
        )
        expect((await request(app).get("/users").set("Authorization", adminAuth)).status).toEqual(
            200,
        )
    })

    it("protects write endpoints on /menus, /categories and /menuStyles", async function () {
        expect(
            (await request(app).post("/menus").send({ name: "Almoço", menu_date: "2026-12-06" }))
                .status,
        ).toEqual(401)

        expect(
            (
                await request(app)
                    .post("/menus")
                    .set("Authorization", kitchenAuth)
                    .send({ name: "Almoço", menu_date: "2026-12-06" })
            ).status,
        ).toEqual(403)

        expect(
            (
                await request(app)
                    .post("/menus")
                    .set("Authorization", moderatorAuth)
                    .send({ name: "Almoço", menu_date: "2026-12-06" })
            ).status,
        ).toEqual(201)

        expect(
            (
                await request(app)
                    .post("/categories")
                    .set("Authorization", kitchenAuth)
                    .send({ name: "Bebidas" })
            ).status,
        ).toEqual(403)

        expect(
            (
                await request(app)
                    .post("/menuStyles")
                    .set("Authorization", kitchenAuth)
                    .send({ primaryColor: "#000000", secondaryColor: "#ffffff" })
            ).status,
        ).toEqual(403)
    })

    it("allows kitchen to create/edit menuItems and tags, but blocks delete", async function () {
        const createdItem = await request(app)
            .post("/menuItems")
            .set("Authorization", kitchenAuth)
            .send({ name: "Risoto", description: "Funghi", price: 48 })
        expect(createdItem.status).toEqual(201)

        const deleteAsKitchen = await request(app)
            .delete(`/menuItems/${createdItem.body.id}`)
            .set("Authorization", kitchenAuth)
        expect(deleteAsKitchen.status).toEqual(403)

        const deleteAsModerator = await request(app)
            .delete(`/menuItems/${createdItem.body.id}`)
            .set("Authorization", moderatorAuth)
        expect(deleteAsModerator.status).toEqual(200)

        const createdTag = await request(app)
            .post("/tags")
            .set("Authorization", kitchenAuth)
            .send({ name: "Sem Glúten" })
        expect(createdTag.status).toEqual(201)

        const deleteTagAsKitchen = await request(app)
            .delete(`/tags/${createdTag.body.id}`)
            .set("Authorization", kitchenAuth)
        expect(deleteTagAsKitchen.status).toEqual(403)
    })

    it("keeps public GET routes accessible without token", async function () {
        expect((await request(app).get("/menus")).status).toEqual(200)
        expect((await request(app).get("/menuItems")).status).toEqual(200)
        expect((await request(app).get("/categories")).status).toEqual(200)
        expect((await request(app).get("/tags")).status).toEqual(200)
        expect((await request(app).get("/menuStyles")).status).toEqual(200)
    })
})
