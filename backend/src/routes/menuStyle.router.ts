import { Router } from "express"
import {
    deleteMenuStyleById,
    getMenuStyleById,
    getMenuStyles,
    patchMenuStyleById,
    postMenuStyle,
    putMenuStyleById,
} from "../controllers/menuStyle.controller.js"
import { validateBody } from "../midlewares/validate.js"
import { createMenuStyleSchema, updateMenuStyleSchema } from "../schemas/menuStyle.schema.js"

const menuStyleRouter = Router()

menuStyleRouter.get("/", getMenuStyles)
menuStyleRouter.get("/:id", getMenuStyleById)
menuStyleRouter.post("/", validateBody(createMenuStyleSchema), postMenuStyle)
menuStyleRouter.delete("/:id", deleteMenuStyleById)
menuStyleRouter.put("/:id", validateBody(createMenuStyleSchema), putMenuStyleById)
menuStyleRouter.patch("/:id", validateBody(updateMenuStyleSchema), patchMenuStyleById)

export default menuStyleRouter
