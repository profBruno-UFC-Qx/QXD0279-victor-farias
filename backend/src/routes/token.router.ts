import { Router } from "express"
import { getToken } from "../controllers/token.controller.js"

const userRouter = Router()

userRouter.post("/", getToken)

export default userRouter
