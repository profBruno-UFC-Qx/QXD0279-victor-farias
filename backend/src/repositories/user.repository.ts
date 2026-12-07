import { AppDataSource } from "../database/data-source.ts"
import { User } from "../database/entities/user.ts"

export default AppDataSource.getRepository(User)
