import { AppDataSource } from "../database/data-source.js"
import { Category } from "../database/entities/category.js"
import { MenuItem } from "../database/entities/menuItem.js"
import { Tag } from "../database/entities/tag.js"
import MenuItemService from "../services/menuItem.service.js"

const menuItemService = new MenuItemService()

export async function getMenuItems(req: any, res: any) {
    const menuItems = await menuItemService.getMenuItems(res.locals.query)

    return res.json({ menuItems })
}

export async function getMenuItemById(req: any, res: any) {
    try {
        const menuItem = await menuItemService.getMenuItemById(req.params.id)

        if (menuItem === null) return res.status(404).json({ message: "MenuItem not found" })

        return res.json(menuItem)
    } catch (e) {
        console.log(e)
        return res.status(500).json("Internal Server Error")
    }
}

export async function postMenuItem(req: any, res: any) {
    const menuItem = new MenuItem()
    menuItem.name = req.body.name
    menuItem.description = req.body.description
    menuItem.price = req.body.price

    if (req.body.tags) {
        const tagIds: any = req.body.tags
        menuItem.tags = tagIds.map((id: any) => ({ id })) as Tag[]
    }

    if (req.body.categoryId !== undefined) {
        menuItem.category = req.body.categoryId
            ? ({ id: Number(req.body.categoryId) } as Category)
            : null
    }

    const menuItemDB = await menuItemService.postMenuItem(menuItem)

    return res.status(201).json(menuItemDB)
}

export async function putMenuItemById(req: any, res: any) {
    try {
        let tagIds: Tag[] = []

        if (req.body.tags) {
            tagIds = req.body.tags.map((id: any) => ({ id })) as Tag[]
        }

        const payload: Partial<MenuItem> = {
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            tags: tagIds,
        }

        if (req.body.categoryId !== undefined) {
            payload.category = req.body.categoryId
                ? ({ id: Number(req.body.categoryId) } as Category)
                : null
        }

        const menuItem = await menuItemService.putMenuItemById(req.params.id, payload as MenuItem)

        if (menuItem === null) return res.status(404).send({ message: "MenuItem not found" })

        return res.json(menuItem)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchMenuItemById(req: any, res: any) {
    try {
        const payload = { ...req.body }

        if (payload.categoryId !== undefined) {
            payload.category = payload.categoryId
                ? ({ id: Number(payload.categoryId) } as Category)
                : null
            delete payload.categoryId
        }

        const menuItem = await menuItemService.patchMenuItemById(req.params.id, payload)

        if (menuItem === null) return res.status(404).send({ message: "MenuItem not found" })

        return res.json(menuItem)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteMenuItemById(req: any, res: any) {
    try {
        const result = await menuItemService.deleteMenuItemById(req.params.id)

        if (!result) return res.status(404).json({ message: "MenuItem not found" })

        return res.json({ message: "MenuItem deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
