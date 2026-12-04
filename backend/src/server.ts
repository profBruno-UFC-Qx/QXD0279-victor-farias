import app from "./app.js"
import { AppDataSource } from "./database/data-source.js"

const PORT = 3000

AppDataSource.initialize()
    .then(() => {
        app.listen(PORT, () => {
            console.log("ligou!")
            console.log(`http://127.0.0.1:${PORT}`)
        })
    })
    .catch((e) => {
        console.log(e)
    })
