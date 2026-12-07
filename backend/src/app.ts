import express from "express"
import swaggerUi from "swagger-ui-express"
import { swaggerDocument } from "./docs/swagger.ts"
import userRouter from "./routes/user.router.ts"
import menuItemRouter from "./routes/menuItem.router.ts"
import menuRouter from "./routes/menu.router.ts"
import tagRouter from "./routes/tag.router.ts"
import tokenRouter from "./routes/token.router.ts"
import categoryRouter from "./routes/category.router.ts"
import menuStyleRouter from "./routes/menuStyle.router.ts"
import cors from "cors"

const app = express()

const route = express.Router()

app.use(cors())
app.use(express.json())

route.get("/", (req, res) => {
    res.json({ message: "opa mundo" })
})

app.get("/docs.json", (_req, res) => {
    res.json(swaggerDocument)
})
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))

app.use(route)
app.use("/users", userRouter)
app.use("/menuItems", menuItemRouter)
app.use("/menus", menuRouter)
app.use("/tags", tagRouter)
app.use("/categories", categoryRouter)
app.use("/menuStyles", menuStyleRouter)
app.use("/token", tokenRouter)

export default app
