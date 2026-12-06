import { Router } from "express"
import {
    deleteMenuItemById,
    getMenuItemById,
    getMenuItems,
    patchMenuItemById,
    postMenuItem,
    putMenuItemById,
} from "../controllers/menuItem.controller.js"
import { authenticate, authorize } from "../midlewares/auth.js"
import { validateBody, validateQuery } from "../midlewares/validate.js"
import {
    createMenuItemSchema,
    menuItemQuerySchema,
    updateMenuItemSchema,
} from "../schemas/menuItem.schema.js"

const menuItemRouter = Router()

menuItemRouter.get("/", validateQuery(menuItemQuerySchema), getMenuItems)
menuItemRouter.get("/:id", getMenuItemById)
menuItemRouter.post(
    "/",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(createMenuItemSchema),
    postMenuItem,
)
menuItemRouter.delete("/:id", authenticate, authorize("admin", "moderator"), deleteMenuItemById)
menuItemRouter.put(
    "/:id",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(createMenuItemSchema),
    putMenuItemById,
)
menuItemRouter.patch(
    "/:id",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(updateMenuItemSchema),
    patchMenuItemById,
)

export default menuItemRouter
