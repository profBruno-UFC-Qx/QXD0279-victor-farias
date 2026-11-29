import { Router } from "express"
import {
    deleteMenuById,
    getMenuById,
    getMenuItemFromMenu,
    getMenus,
    patchMenuById,
    postMenu,
    postMenuItemToMenu,
    putMenuById,
    reorderMenuItems,
} from "../controllers/menu.controller.js"
import { validateBody } from "../midlewares/validate.js"
import { reorderMenuSchema } from "../schemas/menu.schema.js"

const menuRouter = Router()

menuRouter.get("/", getMenus)
menuRouter.get("/:id", getMenuById)
menuRouter.post("/", postMenu)
menuRouter.delete("/:id", deleteMenuById)
menuRouter.put("/:id", putMenuById)
menuRouter.patch("/:id", patchMenuById)
menuRouter.patch("/:id/reorder", validateBody(reorderMenuSchema), reorderMenuItems)

menuRouter.post("/:id/items", postMenuItemToMenu)
menuRouter.get("/:menuId/items/:itemId", getMenuItemFromMenu)

export default menuRouter
