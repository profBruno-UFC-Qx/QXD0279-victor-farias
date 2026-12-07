import app from "./app.js"
import { AppDataSource } from "./database/data-source.js"
import { seedDatabase } from "./database/seed.js"

const PORT = 3000

AppDataSource.initialize()
    .then(async () => {
        await seedDatabase()
        app.listen(PORT, () => {
            console.log("ligou!")
            console.log(`http://127.0.0.1:${PORT}`)
        })
    })
    .catch((e) => {
        console.log(e)
    })
