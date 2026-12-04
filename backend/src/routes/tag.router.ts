import { Router } from "express"
import {
    deleteTagById,
    getTagById,
    getTags,
    patchTagById,
    postTag,
    putTagById,
} from "../controllers/tag.controller.js"
import { validateBody } from "../midlewares/validate.js"
import { createTagSchema, updateTagSchema } from "../schemas/tag.schema.js"

const tagRouter = Router()

tagRouter.get("/", getTags)
tagRouter.get("/:id", getTagById)
tagRouter.post("/", validateBody(createTagSchema), postTag)
tagRouter.delete("/:id", deleteTagById)
tagRouter.put("/:id", validateBody(createTagSchema), putTagById)
tagRouter.patch("/:id", validateBody(updateTagSchema), patchTagById)

export default tagRouter
