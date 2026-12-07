import { Router } from "express"
import {
    deleteTagById,
    getTagById,
    getTags,
    patchTagById,
    postTag,
    putTagById,
} from "../controllers/tag.controller.ts"
import { authenticate, authorize } from "../midlewares/auth.ts"
import { validateBody, validateQuery } from "../midlewares/validate.ts"
import { createTagSchema, tagQuerySchema, updateTagSchema } from "../schemas/tag.schema.ts"

const tagRouter = Router()

tagRouter.get("/", validateQuery(tagQuerySchema), getTags)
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
