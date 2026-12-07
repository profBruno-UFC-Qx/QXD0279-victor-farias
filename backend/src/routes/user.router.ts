import { Router } from "express"
import {
    deleteUserById,
    getUserById,
    getUsers,
    patchUserById,
    postUser,
    putUserById,
} from "../controllers/user.controller.ts"
import { authenticate, requireAdmin } from "../midlewares/auth.ts"
import { validateBody, validateQuery } from "../midlewares/validate.ts"
import { createUserSchema, updateUserSchema, userQuerySchema } from "../schemas/user.schema.ts"

const userRouter = Router()

userRouter.use(authenticate, requireAdmin)

userRouter.get("/", validateQuery(userQuerySchema), getUsers)
userRouter.get("/:id", getUserById)
userRouter.post("/", validateBody(createUserSchema), postUser)
userRouter.delete("/:id", deleteUserById)
userRouter.put("/:id", validateBody(createUserSchema), putUserById)
userRouter.patch("/:id", validateBody(updateUserSchema), patchUserById)

export default userRouter
