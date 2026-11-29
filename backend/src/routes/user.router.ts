import { Router } from "express"
import {
    deleteUserById,
    getUserById,
    getUsers,
    patchUserById,
    postUser,
    putUserById,
} from "../controllers/user.controller.js"

const userRouter = Router()

userRouter.get("/", getUsers)
userRouter.get("/:id", getUserById)
userRouter.post("/", postUser)
userRouter.delete("/:id", deleteUserById)
userRouter.put("/:id", putUserById)
userRouter.patch("/:id", patchUserById)

export default userRouter
