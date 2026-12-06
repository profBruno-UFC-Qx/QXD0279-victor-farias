import { Router } from "express"
import {
    deleteMenuById,
    deleteMenuItemFromMenu,
    getMenuById,
    getMenuItemFromMenu,
    getMenus,
    patchMenuById,
    postMenu,
    postMenuItemToMenu,
    putMenuById,
    reorderMenuItems,
} from "../controllers/menu.controller.js"
import { authenticate, requireAdmin } from "../midlewares/auth.js"
import { validateBody } from "../midlewares/validate.js"
import {
    addMenuItemsSchema,
    createMenuSchema,
    reorderMenuSchema,
    updateMenuSchema,
} from "../schemas/menu.schema.js"

const menuRouter = Router()

menuRouter.get("/", getMenus)
menuRouter.get("/:id", getMenuById)
menuRouter.post("/", validateBody(createMenuSchema), postMenu)
menuRouter.delete("/:id", authenticate, requireAdmin, deleteMenuById)
menuRouter.put("/:id", validateBody(createMenuSchema), putMenuById)
menuRouter.patch("/:id", validateBody(updateMenuSchema), patchMenuById)
menuRouter.patch("/:id/reorder", validateBody(reorderMenuSchema), reorderMenuItems)

menuRouter.post("/:id/items", validateBody(addMenuItemsSchema), postMenuItemToMenu)
menuRouter.get("/:menuId/items/:itemId", getMenuItemFromMenu)
menuRouter.delete("/:menuId/items/:itemId", deleteMenuItemFromMenu)

export default menuRouter
