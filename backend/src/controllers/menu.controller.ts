import { Menu } from "../database/entities/menu.ts"
import { MenuStyle } from "../database/entities/menuStyle.ts"
import MenuService from "../services/menu.service.ts"

const menuService = new MenuService()

export async function getMenus(req: any, res: any) {
    const menus = await menuService.getMenus(res.locals.query)

    return res.json({ menus })
}

export async function getMenuById(req: any, res: any) {
    try {
        const menu = await menuService.getMenuById(req.params.id)

        if (menu === null) return res.status(404).json({ message: "Menu not found" })

        return res.json(menu)
    } catch (e) {
        console.log(e)
        return res.status(500).json("Internal Server Error")
    }
}

export async function postMenu(req: any, res: any) {
    const menu = new Menu()
    menu.name = req.body.name
    menu.menu_date = req.body.menu_date

    if (req.body.menuStyleId !== undefined) {
        menu.menuStyle = req.body.menuStyleId
            ? ({ id: Number(req.body.menuStyleId) } as MenuStyle)
            : null
    }

    const menuDB = await menuService.postMenu(menu)

    return res.status(201).json(menuDB)
}

export async function putMenuById(req: any, res: any) {
    try {
        const payload = { ...req.body }

        if (payload.menuStyleId !== undefined) {
            payload.menuStyle = payload.menuStyleId
                ? ({ id: Number(payload.menuStyleId) } as MenuStyle)
                : null
            delete payload.menuStyleId
        }

        const menu = await menuService.putMenuById(req.params.id, payload)

        if (menu === null) return res.status(404).send({ message: "menu not found" })

        return res.json(menu)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchMenuById(req: any, res: any) {
    try {
        const payload = { ...req.body }

        if (payload.menuStyleId !== undefined) {
            payload.menuStyle = payload.menuStyleId
                ? ({ id: Number(payload.menuStyleId) } as MenuStyle)
                : null
            delete payload.menuStyleId
        }

        const menu = await menuService.patchMenuById(req.params.id, payload)

        if (menu === null) return res.status(404).send({ message: "menu not found" })

        return res.json(menu)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteMenuById(req: any, res: any) {
    try {
        const result = await menuService.deleteMenuById(req.params.id)

        if (!result) return res.status(404).json({ message: "menu not found" })

        return res.json({ message: "menu deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function postMenuItemToMenu(req: any, res: any) {
    try {
        const menu = await menuService.postMenuItemToMenu(req.params.id, req.body.menuItems)

        if (menu === null) return res.status(404).send({ message: "Menu not found." })

        return res.status(201).json(menu)
    } catch (e) {
        console.log(e)
        res.status(500).send({ message: "Internal Server Error" })
    }
}

export async function getMenuItemFromMenu(req: any, res: any) {
    const menu = await menuService.getMenuItemFromMenu(Number(req.params.menuId))

    if (menu === null) return res.status(404).json({ message: "Menu not found" })

    return res.status(200).json({ menu })
}

export async function patchMenuItemInMenu(req: any, res: any) {
    try {
        const updated = await menuService.patchMenuItemInMenu(
            Number(req.params.menuId),
            Number(req.params.itemId),
            req.body,
        )

        if (updated === null) {
            return res.status(404).json({ message: "MenuItem not found in menu" })
        }

        return res.status(200).json(updated)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteMenuItemFromMenu(req: any, res: any) {
    try {
        const result = await menuService.deleteMenuItemFromMenu(
            Number(req.params.menuId),
            Number(req.params.itemId),
        )

        if (!result) return res.status(404).json({ message: "MenuItem not found in menu" })

        return res.status(200).json({ message: "MenuItem removed from menu" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function reorderMenuItems(req: any, res: any) {
    try {
        const result = await menuService.reorderMenuItems(Number(req.params.id), req.body.itemIds)

        if (result.status === "not_found") {
            return res.status(404).json({ message: "Menu not found" })
        }

        if (result.status === "invalid_items") {
            return res.status(400).json({ message: result.message })
        }

        return res.status(200).json(result.menu)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
