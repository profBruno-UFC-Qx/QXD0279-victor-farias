import { Router } from "express"
import { getToken } from "../controllers/token.controller.ts"
import { validateBody } from "../midlewares/validate.ts"
import { tokenSchema } from "../schemas/token.schema.ts"

const tokenRouter = Router()

tokenRouter.post("/", validateBody(tokenSchema), getToken)

export default tokenRouter
