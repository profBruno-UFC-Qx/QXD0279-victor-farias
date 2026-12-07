import { Router } from "express"
import {
    deleteMenuStyleById,
    getMenuStyleById,
    getMenuStyles,
    patchMenuStyleById,
    postMenuStyle,
    putMenuStyleById,
} from "../controllers/menuStyle.controller.ts"
import { authenticate, authorize } from "../midlewares/auth.ts"
import { validateBody } from "../midlewares/validate.ts"
import { createMenuStyleSchema, updateMenuStyleSchema } from "../schemas/menuStyle.schema.ts"

const menuStyleRouter = Router()

menuStyleRouter.get("/", getMenuStyles)
menuStyleRouter.get("/:id", getMenuStyleById)
menuStyleRouter.post(
    "/",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createMenuStyleSchema),
    postMenuStyle,
)
menuStyleRouter.delete("/:id", authenticate, authorize("admin", "moderator"), deleteMenuStyleById)
menuStyleRouter.put(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createMenuStyleSchema),
    putMenuStyleById,
)
menuStyleRouter.patch(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(updateMenuStyleSchema),
    patchMenuStyleById,
)

export default menuStyleRouter
