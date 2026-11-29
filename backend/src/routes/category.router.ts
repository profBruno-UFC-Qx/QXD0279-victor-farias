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
import { validateBody } from "../midlewares/validate.js"
import {
    createCategorySchema,
    reorderCategoriesSchema,
    updateCategorySchema,
} from "../schemas/category.schema.js"

const categoryRouter = Router()

categoryRouter.get("/", getCategories)
categoryRouter.patch("/reorder", validateBody(reorderCategoriesSchema), reorderCategories)
categoryRouter.get("/:id", getCategoryById)
categoryRouter.post("/", validateBody(createCategorySchema), postCategory)
categoryRouter.put("/:id", validateBody(createCategorySchema), putCategoryById)
categoryRouter.patch("/:id", validateBody(updateCategorySchema), patchCategoryById)
categoryRouter.delete("/:id", deleteCategoryById)

export default categoryRouter
