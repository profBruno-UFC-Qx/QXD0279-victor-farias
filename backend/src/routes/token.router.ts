import { Router } from "express"
import { getToken } from "../controllers/token.controller.js"
import { validateBody } from "../midlewares/validate.js"
import { tokenSchema } from "../schemas/token.schema.js"

const tokenRouter = Router()

tokenRouter.post("/", validateBody(tokenSchema), getToken)

export default tokenRouter
