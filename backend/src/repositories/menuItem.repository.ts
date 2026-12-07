import { AppDataSource } from "../database/data-source.ts"
import { MenuItem } from "../database/entities/menuItem.ts"

export default AppDataSource.getRepository(MenuItem)
