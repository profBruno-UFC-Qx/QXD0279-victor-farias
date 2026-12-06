import { Router } from "express"
import {
    deleteMenuItemById,
    getMenuItemById,
    getMenuItems,
    patchMenuItemById,
    postMenuItem,
    putMenuItemById,
} from "../controllers/menuItem.controller.js"
import { validateBody, validateQuery } from "../midlewares/validate.js"
import {
    createMenuItemSchema,
    menuItemQuerySchema,
    updateMenuItemSchema,
} from "../schemas/menuItem.schema.js"

const menuItemRouter = Router()

menuItemRouter.get("/", validateQuery(menuItemQuerySchema), getMenuItems)
menuItemRouter.get("/:id", getMenuItemById)
menuItemRouter.post("/", validateBody(createMenuItemSchema), postMenuItem)
menuItemRouter.delete("/:id", deleteMenuItemById)
menuItemRouter.put("/:id", validateBody(createMenuItemSchema), putMenuItemById)
menuItemRouter.patch("/:id", validateBody(updateMenuItemSchema), patchMenuItemById)

export default menuItemRouter
