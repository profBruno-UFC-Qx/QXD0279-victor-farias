import request from "supertest"
import app from "../src/app.ts"
import { AppDataSource } from "../src/database/data-source.ts"
import { Tag } from "../src/database/entities/tag.ts"
import { getAuthHeader } from "./helpers/auth.ts"

const adminAuth = getAuthHeader("admin")

async function getTag() {
    const repo = AppDataSource.getRepository(Tag)
    const tag = new Tag()
    tag.name = "test"

    return await repo.save(tag)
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

describe("GET /tags", function () {
    it("test 0", async function () {
        const response = await request(app).get("/tags")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({ tags: [] })
    })

    it("filters tags by name using LIKE", async function () {
        await request(app)
            .post("/tags")
            .set("Authorization", adminAuth)
            .send({ name: "Vegetariano" })
        await request(app).post("/tags").set("Authorization", adminAuth).send({ name: "Picante" })

        const response = await request(app).get("/tags?name=veg")

        expect(response.status).toEqual(200)
        expect(response.body.tags).toHaveLength(1)
        expect(response.body.tags[0].name).toEqual("Vegetariano")
    })
})

describe("POST /tags", function () {
    it("test 0", async function () {
        const response = await request(app).post("/tags").set("Authorization", adminAuth).send({
            name: "test",
        })

        expect(response.status).toEqual(201)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
        })
    })

    it("test getById", async function () {
        await getTag()

        const response = await request(app).get("/tags/1")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
        })
    })

    it("test 1", async function () {
        await getTag()

        const response = await request(app).get("/tags")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            tags: [
                {
                    id: 1,
                    name: "test",
                },
            ],
        })
    })

    it("test 2", async function () {
        await getTag()
        const delResponse = await request(app).delete("/tags/1").set("Authorization", adminAuth)
        const notFoundResponse = await request(app)
            .delete("/tags/999")
            .set("Authorization", adminAuth)
        const response = await request(app).get("/tags")

        expect(delResponse.status).toEqual(200)
        expect(notFoundResponse.status).toEqual(404)
        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            tags: [],
        })
    })
})

describe("PATCH /tags/:id", function () {
    it("test 0", async function () {
        await getTag()
        const response = await request(app)
            .patch("/tags/1")
            .set("Authorization", adminAuth)
            .send({ price: 5 })
        const responseGet = await request(app).get("/tags/1")

        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
        })

        expect(responseGet.status).toEqual(200)
        expect(responseGet.header["content-type"]).toMatch(/json/)
        expect(responseGet.body).toEqual({
            id: 1,
            name: "test",
        })
    })
})
