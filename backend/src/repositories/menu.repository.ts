import { AppDataSource } from "../database/data-source.ts"
import { Menu } from "../database/entities/menu.ts"

export default AppDataSource.getRepository(Menu)
