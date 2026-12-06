import { Router } from "express"
import {
    deleteMenuStyleById,
    getMenuStyleById,
    getMenuStyles,
    patchMenuStyleById,
    postMenuStyle,
    putMenuStyleById,
} from "../controllers/menuStyle.controller.js"
import { authenticate, authorize } from "../midlewares/auth.js"
import { validateBody } from "../midlewares/validate.js"
import { createMenuStyleSchema, updateMenuStyleSchema } from "../schemas/menuStyle.schema.js"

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
