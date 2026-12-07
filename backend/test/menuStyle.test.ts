import request from "supertest"
import app from "../src/app.ts"
import { AppDataSource } from "../src/database/data-source.ts"
import { MenuStyle } from "../src/database/entities/menuStyle.ts"
import { getAuthHeader } from "./helpers/auth.ts"

const adminAuth = getAuthHeader("admin")

async function getMenuStyle() {
    const repo = AppDataSource.getRepository(MenuStyle)
    const menuStyle = new MenuStyle()
    menuStyle.primaryColor = "#FF0000"
    menuStyle.secondaryColor = "#00FF00"

    return await repo.save(menuStyle)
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

describe("GET /menuStyles", function () {
    it("test 0", async function () {
        const response = await request(app).get("/menuStyles")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({ menuStyles: [] })
    })
})

describe("POST /menuStyles", function () {
    it("test 0", async function () {
        const response = await request(app)
            .post("/menuStyles")
            .set("Authorization", adminAuth)
            .send({
                primaryColor: "#111111",
                secondaryColor: "#222222",
            })

        expect(response.status).toEqual(201)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            primaryColor: "#111111",
            secondaryColor: "#222222",
        })
    })

    it("test getById", async function () {
        await getMenuStyle()

        const response = await request(app).get("/menuStyles/1")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            primaryColor: "#FF0000",
            secondaryColor: "#00FF00",
            menus: [],
        })
    })

    it("test delete", async function () {
        await getMenuStyle()
        await request(app).delete("/menuStyles/1").set("Authorization", adminAuth)
        const response = await request(app).get("/menuStyles")

        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ menuStyles: [] })
    })
})

describe("PATCH /menuStyles/:id", function () {
    it("test 0", async function () {
        await getMenuStyle()
        const response = await request(app)
            .patch("/menuStyles/1")
            .set("Authorization", adminAuth)
            .send({ primaryColor: "#0000FF" })

        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
            id: 1,
            primaryColor: "#0000FF",
            secondaryColor: "#00FF00",
        })
    })
})

describe("MenuStyle OneToMany Menu", function () {
    it("links multiple menus to one menuStyle", async function () {
        const style = await getMenuStyle()

        const m1 = await request(app).post("/menus").set("Authorization", adminAuth).send({
            name: "Almoço",
            menu_date: "2026-11-29",
            menuStyleId: style.id,
        })
        const m2 = await request(app).post("/menus").set("Authorization", adminAuth).send({
            name: "Jantar",
            menu_date: "2026-11-29",
            menuStyleId: style.id,
        })

        expect(m1.status).toEqual(201)
        expect(m2.status).toEqual(201)

        const menuRes = await request(app).get(`/menus/${m1.body.id}`)
        expect(menuRes.status).toEqual(200)
        expect(menuRes.body.menuStyle).toEqual({
            id: style.id,
            primaryColor: "#FF0000",
            secondaryColor: "#00FF00",
        })

        const styleRes = await request(app).get(`/menuStyles/${style.id}`)
        expect(styleRes.status).toEqual(200)
        expect(styleRes.body.menus).toHaveLength(2)
    })
})
