import { Router } from "express"
import {
    deleteCategoryById,
    getCategories,
    getCategoryById,
    patchCategoryById,
    postCategory,
    putCategoryById,
    reorderCategories,
} from "../controllers/category.controller.js"
import { authenticate, authorize } from "../midlewares/auth.js"
import { validateBody } from "../midlewares/validate.js"
import {
    createCategorySchema,
    reorderCategoriesSchema,
    updateCategorySchema,
} from "../schemas/category.schema.js"

const categoryRouter = Router()

categoryRouter.get("/", getCategories)
categoryRouter.patch(
    "/reorder",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(reorderCategoriesSchema),
    reorderCategories,
)
categoryRouter.get("/:id", getCategoryById)
categoryRouter.post(
    "/",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createCategorySchema),
    postCategory,
)
categoryRouter.put(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(createCategorySchema),
    putCategoryById,
)
categoryRouter.patch(
    "/:id",
    authenticate,
    authorize("admin", "moderator"),
    validateBody(updateCategorySchema),
    patchCategoryById,
)
categoryRouter.delete("/:id", authenticate, authorize("admin", "moderator"), deleteCategoryById)

export default categoryRouter
