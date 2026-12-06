import { Router } from "express"
import {
    deleteTagById,
    getTagById,
    getTags,
    patchTagById,
    postTag,
    putTagById,
} from "../controllers/tag.controller.js"
import { authenticate, authorize } from "../midlewares/auth.js"
import { validateBody } from "../midlewares/validate.js"
import { createTagSchema, updateTagSchema } from "../schemas/tag.schema.js"

const tagRouter = Router()

tagRouter.get("/", getTags)
tagRouter.get("/:id", getTagById)
tagRouter.post(
    "/",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(createTagSchema),
    postTag,
)
tagRouter.delete("/:id", authenticate, authorize("admin", "moderator"), deleteTagById)
tagRouter.put(
    "/:id",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(createTagSchema),
    putTagById,
)
tagRouter.patch(
    "/:id",
    authenticate,
    authorize("admin", "moderator", "kitchen"),
    validateBody(updateTagSchema),
    patchTagById,
)

export default tagRouter
