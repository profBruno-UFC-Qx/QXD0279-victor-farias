import { Router } from "express"
import {
    deleteMenuById,
    deleteMenuItemFromMenu,
    getMenuById,
    getMenuItemFromMenu,
    getMenus,
    patchMenuById,
    patchMenuItemInMenu,
    postMenu,
    postMenuItemToMenu,
    putMenuById,
    reorderMenuItems,
} from "../controllers/menu.controller.ts"
import { authenticate, authorize, requireAdmin } from "../midlewares/auth.ts"
import { validateBody, validateQuery } from "../midlewares/validate.ts"
import {
    addMenuItemsSchema,
    createMenuSchema,
    menuQuerySchema,
    reorderMenuSchema,
    updateMenuItemInMenuSchema,
    updateMenuSchema,
} from "../schemas/menu.schema.ts"

const menuRouter = Router()

menuRouter.get("/", validateQuery(menuQuerySchema), getMenus)
menuRouter.get("/:id", getMenuById)
menuRouter.post(
    "/",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createMenuSchema),
    postMenu,
)
menuRouter.delete("/:id", authenticate, requireAdmin, deleteMenuById)
menuRouter.put(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createMenuSchema),
    putMenuById,
)
menuRouter.patch(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(updateMenuSchema),
    patchMenuById,
)
menuRouter.patch(
    "/:id/reorder",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(reorderMenuSchema),
    reorderMenuItems,
)

menuRouter.post(
    "/:id/items",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(addMenuItemsSchema),
    postMenuItemToMenu,
)
menuRouter.get("/:menuId/items/:itemId", getMenuItemFromMenu)
menuRouter.patch(
    "/:menuId/items/:itemId",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(updateMenuItemInMenuSchema),
    patchMenuItemInMenu,
)
menuRouter.delete(
    "/:menuId/items/:itemId",
    authenticate,
    authorize("admin", "moderator"),
    deleteMenuItemFromMenu,
)

export default menuRouter
