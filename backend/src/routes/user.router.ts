import { Router } from "express"
import {
    deleteUserById,
    getUserById,
    getUsers,
    patchUserById,
    postUser,
    putUserById,
} from "../controllers/user.controller.js"
import { validateBody } from "../midlewares/validate.js"
import { createUserSchema, updateUserSchema } from "../schemas/user.schema.js"

const userRouter = Router()

userRouter.get("/", getUsers)
userRouter.get("/:id", getUserById)
userRouter.post("/", validateBody(createUserSchema), postUser)
userRouter.delete("/:id", deleteUserById)
userRouter.put("/:id", validateBody(createUserSchema), putUserById)
userRouter.patch("/:id", validateBody(updateUserSchema), patchUserById)

export default userRouter
