import { MenuStyle } from "../database/entities/menuStyle.ts"
import MenuStyleService from "../services/menuStyle.service.ts"

const menuStyleService = new MenuStyleService()

export async function getMenuStyles(req: any, res: any) {
    const menuStyles = await menuStyleService.getMenuStyles(req.query)

    return res.json({ menuStyles })
}

export async function getMenuStyleById(req: any, res: any) {
    try {
        const menuStyle = await menuStyleService.getMenuStyleById(req.params.id)

        if (menuStyle === null) return res.status(404).json({ message: "MenuStyle not found" })

        return res.json(menuStyle)
    } catch (e) {
        console.log(e)
        return res.status(500).json("Internal Server Error")
    }
}

export async function postMenuStyle(req: any, res: any) {
    const menuStyle = new MenuStyle()
    menuStyle.primaryColor = req.body.primaryColor
    menuStyle.secondaryColor = req.body.secondaryColor

    const menuStyleDB = await menuStyleService.postMenuStyle(menuStyle)

    return res.status(201).json(menuStyleDB)
}

export async function putMenuStyleById(req: any, res: any) {
    try {
        const menuStyle = await menuStyleService.putMenuStyleById(req.params.id, req.body)

        if (menuStyle === null) return res.status(404).send({ message: "menuStyle not found" })

        return res.json(menuStyle)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchMenuStyleById(req: any, res: any) {
    try {
        const menuStyle = await menuStyleService.patchMenuStyleById(req.params.id, req.body)

        if (menuStyle === null) return res.status(404).send({ message: "menuStyle not found" })

        return res.json(menuStyle)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteMenuStyleById(req: any, res: any) {
    try {
        const result = await menuStyleService.deleteMenuStyleById(req.params.id)

        if (!result) return res.status(404).json({ message: "menuStyle not found" })

        return res.json({ message: "menuStyle deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
