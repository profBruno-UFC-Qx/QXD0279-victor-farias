import { Router } from "express"
import {
    deleteCategoryById,
    getCategories,
    getCategoryById,
    patchCategoryById,
    postCategory,
    putCategoryById,
    reorderCategories,
} from "../controllers/category.controller.ts"
import { authenticate, authorize } from "../midlewares/auth.ts"
import { validateBody, validateQuery } from "../midlewares/validate.ts"
import {
    categoryQuerySchema,
    createCategorySchema,
    reorderCategoriesSchema,
    updateCategorySchema,
} from "../schemas/category.schema.ts"

const categoryRouter = Router()

categoryRouter.get("/", validateQuery(categoryQuerySchema), getCategories)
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
