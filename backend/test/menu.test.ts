import request from "supertest"
import app from "../src/app.ts"
import { AppDataSource } from "../src/database/data-source.ts"
import { Menu } from "../src/database/entities/menu.ts"
import { MenuItem } from "../src/database/entities/menuItem.ts"
import { createUserAndGetToken, getAuthHeader } from "./helpers/auth.ts"

const adminAuth = getAuthHeader("admin")

async function getMenu() {
    const repo = AppDataSource.getRepository(Menu)
    const menu = new Menu()
    menu.name = "test"
    menu.menu_date = "2020-05-02"

    return await repo.save(menu)
}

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

describe("GET /menus", function () {
    it("test 0", async function () {
        const response = await request(app).get("/menus")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({ menus: [] })
    })

    it("filters menus by name using LIKE", async function () {
        await request(app)
            .post("/menus")
            .set("Authorization", adminAuth)
            .send({ name: "Cardápio de Almoço", menu_date: "2026-12-06" })
        await request(app)
            .post("/menus")
            .set("Authorization", adminAuth)
            .send({ name: "Cardápio de Jantar", menu_date: "2026-12-06" })

        const response = await request(app).get("/menus?name=jantar")

        expect(response.status).toEqual(200)
        expect(response.body.menus).toHaveLength(1)
        expect(response.body.menus[0].name).toEqual("Cardápio de Jantar")
    })
})

describe("POST /menus", function () {
    it("test 0", async function () {
        const response = await request(app).post("/menus").set("Authorization", adminAuth).send({
            name: "test",
            menu_date: "2020-05-05",
        })

        expect(response.status).toEqual(201)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
            menu_date: "2020-05-05",
        })
    })

    it("test getById", async function () {
        await getMenu()

        const response = await request(app).get("/menus/1")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "test",
            menu_date: "2020-05-02",
            menuToMenuItems: [],
            categories: [],
            menuStyle: null,
        })
    })

    it("test 1", async function () {
        await getMenu()

        const response = await request(app).get("/menus")

        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            menus: [
                {
                    id: 1,
                    name: "test",
                    menu_date: "2020-05-02",
                    menuToMenuItems: [],
                    categories: [],
                    menuStyle: null,
                },
            ],
        })
    })

    it("test 2", async function () {
        await getMenu()
        const adminToken = await createUserAndGetToken("admin")
        const delResponse = await request(app)
            .delete("/menus/1")
            .set("Authorization", `Bearer ${adminToken}`)
        const response = await request(app).get("/menus")

        expect(delResponse.status).toEqual(200)
        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            menus: [],
        })
    })

    it("rejects DELETE /menus/:id without token (401)", async function () {
        await getMenu()
        const delResponse = await request(app).delete("/menus/1")

        expect(delResponse.status).toEqual(401)

        const response = await request(app).get("/menus")
        expect(response.body.menus).toHaveLength(1)
    })

    it("rejects DELETE /menus/:id for non-admin roles (403)", async function () {
        await getMenu()
        const kitchenToken = await createUserAndGetToken("kitchen")
        const moderatorToken = await createUserAndGetToken("moderator")

        const kitchenRes = await request(app)
            .delete("/menus/1")
            .set("Authorization", `Bearer ${kitchenToken}`)
        expect(kitchenRes.status).toEqual(403)

        const moderatorRes = await request(app)
            .delete("/menus/1")
            .set("Authorization", `Bearer ${moderatorToken}`)
        expect(moderatorRes.status).toEqual(403)

        const response = await request(app).get("/menus")
        expect(response.body.menus).toHaveLength(1)
    })
})

describe("PATCH /menus/:id", function () {
    it("test 0", async function () {
        await getMenu()
        const response = await request(app)
            .patch("/menus/1")
            .set("Authorization", adminAuth)
            .send({ name: "testa" })
        const responseGet = await request(app).get("/menus/1")

        expect(response.status).toEqual(200)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual({
            id: 1,
            name: "testa",
            menu_date: "2020-05-02",
        })

        expect(responseGet.status).toEqual(200)
        expect(responseGet.header["content-type"]).toMatch(/json/)
        expect(responseGet.body).toEqual({
            id: 1,
            name: "testa",
            menu_date: "2020-05-02",
            menuToMenuItems: [],
            categories: [],
            menuStyle: null,
        })
    })
})

describe("POST /menus/:id/items", function () {
    it("test 0", async function () {
        await getMenu()
        await getMenuItem()
        const response = await request(app)
            .post("/menus/1/items")
            .set("Authorization", adminAuth)
            .send({
                menuItems: [{ id: 1, price: 5 }],
            })

        expect(response.status).toEqual(201)
        expect(response.header["content-type"]).toMatch(/json/)
        expect(response.body).toEqual([
            {
                id: 1,
                menu: {
                    id: 1,
                    menu_date: "2020-05-02",
                    name: "test",
                },
                menuItem: {
                    description: "test",
                    id: 1,
                    name: "test",
                    price: 2,
                    tags: [],
                },
                price: 5,
                position: 0,
                category: null,
            },
        ])
    })
})

describe("PATCH /menus/:id/reorder", function () {
    it("reorders MenuToMenuItem records and persists order on GET /menus/:id", async function () {
        await getMenu()
        const item1 = await getMenuItem()
        const item2 = await getMenuItem()
        const item3 = await getMenuItem()

        const added = await request(app)
            .post("/menus/1/items")
            .set("Authorization", adminAuth)
            .send({
                menuItems: [
                    { id: item1.id, price: 10 },
                    { id: item2.id, price: 20 },
                    { id: item3.id, price: 30 },
                ],
            })

        expect(added.status).toEqual(201)
        const [mtm1, mtm2, mtm3] = added.body

        const reorderResponse = await request(app)
            .patch("/menus/1/reorder")
            .set("Authorization", adminAuth)
            .send({ itemIds: [mtm3.id, mtm1.id, mtm2.id] })

        expect(reorderResponse.status).toEqual(200)
        expect(reorderResponse.body.menuToMenuItems.map((i: any) => i.id)).toEqual([
            mtm3.id,
            mtm1.id,
            mtm2.id,
        ])
        expect(reorderResponse.body.menuToMenuItems.map((i: any) => i.position)).toEqual([0, 1, 2])

        const getResponse = await request(app).get("/menus/1")
        expect(getResponse.status).toEqual(200)
        expect(getResponse.body.menuToMenuItems.map((i: any) => i.id)).toEqual([
            mtm3.id,
            mtm1.id,
            mtm2.id,
        ])
    })

    it("returns 404 when menu does not exist", async function () {
        const response = await request(app)
            .patch("/menus/999/reorder")
            .set("Authorization", adminAuth)
            .send({ itemIds: [1] })

        expect(response.status).toEqual(404)
    })

    it("returns 400 when itemIds do not belong to the menu", async function () {
        await getMenu()
        const response = await request(app)
            .patch("/menus/1/reorder")
            .set("Authorization", adminAuth)
            .send({ itemIds: [999] })

        expect(response.status).toEqual(400)
    })

    it("returns 400 when itemIds contains duplicates", async function () {
        await getMenu()
        const item1 = await getMenuItem()
        const added = await request(app)
            .post("/menus/1/items")
            .set("Authorization", adminAuth)
            .send({ menuItems: [{ id: item1.id, price: 10 }] })

        const response = await request(app)
            .patch("/menus/1/reorder")
            .set("Authorization", adminAuth)
            .send({ itemIds: [added.body[0].id, added.body[0].id] })

        expect(response.status).toEqual(400)
    })
})

describe("DELETE /menus/:menuId/items/:itemId", function () {
    it("removes a menuItem from a menu", async function () {
        await getMenu()
        const item = await getMenuItem()

        const added = await request(app)
            .post("/menus/1/items")
            .set("Authorization", adminAuth)
            .send({ menuItems: [{ id: item.id, price: 10 }] })

        expect(added.status).toEqual(201)

        const delResponse = await request(app)
            .delete(`/menus/1/items/${added.body[0].id}`)
            .set("Authorization", adminAuth)
        expect(delResponse.status).toEqual(200)

        const menuResponse = await request(app).get("/menus/1")
        expect(menuResponse.status).toEqual(200)
        expect(menuResponse.body.menuToMenuItems).toEqual([])

        const notFoundResponse = await request(app)
            .delete(`/menus/1/items/${added.body[0].id}`)
            .set("Authorization", adminAuth)
        expect(notFoundResponse.status).toEqual(404)
    })

    it("allows deleting a MenuItem even when linked to a Menu", async function () {
        await getMenu()
        const item = await getMenuItem()

        await request(app)
            .post("/menus/1/items")
            .set("Authorization", adminAuth)
            .send({ menuItems: [{ id: item.id, price: 10 }] })

        const delResponse = await request(app)
            .delete(`/menuItems/${item.id}`)
            .set("Authorization", adminAuth)
        expect(delResponse.status).toEqual(200)

        const menuResponse = await request(app).get("/menus/1")
        expect(menuResponse.status).toEqual(200)
        expect(menuResponse.body.menuToMenuItems).toEqual([])
    })
})
