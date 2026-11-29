import express from "express"
import userRouter from "./routes/user.router.js"
import menuItemRouter from "./routes/menuItem.router.js"
import menuRouter from "./routes/menu.router.js"
import tagRouter from "./routes/tag.router.js"
import tokenRouter from "./routes/token.router.js"
import categoryRouter from "./routes/category.router.js"
import menuStyleRouter from "./routes/menuStyle.router.js"
import cors from "cors"

const app = express()

const route = express.Router()

app.use(cors())
app.use(express.json())

route.get("/", (req, res) => {
    res.json({ message: "opa mundo" })
})

app.use(route)
app.use("/users", userRouter)
app.use("/menuItems", menuItemRouter)
app.use("/menus", menuRouter)
app.use("/tags", tagRouter)
app.use("/categories", categoryRouter)
app.use("/menuStyles", menuStyleRouter)
app.use("/token", tokenRouter)

export default app
