import app from "./app.ts"
import { AppDataSource } from "./database/data-source.ts"
import { seedDatabase } from "./database/seed.ts"

const PORT = 3000

AppDataSource.initialize()
    .then(async () => {
        await seedDatabase()
        app.listen(PORT, () => {
            console.log("ligou!")
            console.log(`http://127.0.0.1:${PORT}`)
            console.log(`Swagger: http://127.0.0.1:${PORT}/docs`)
        })
    })
    .catch((e) => {
        console.log(e)
    })
