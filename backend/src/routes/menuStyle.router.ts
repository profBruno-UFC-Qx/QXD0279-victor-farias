import { Router } from "express"
import {
    deleteMenuStyleById,
    getMenuStyleById,
    getMenuStyles,
    patchMenuStyleById,
    postMenuStyle,
    putMenuStyleById,
} from "../controllers/menuStyle.controller.js"

const menuStyleRouter = Router()

menuStyleRouter.get("/", getMenuStyles)
menuStyleRouter.get("/:id", getMenuStyleById)
menuStyleRouter.post("/", postMenuStyle)
menuStyleRouter.delete("/:id", deleteMenuStyleById)
menuStyleRouter.put("/:id", putMenuStyleById)
menuStyleRouter.patch("/:id", patchMenuStyleById)

export default menuStyleRouter
