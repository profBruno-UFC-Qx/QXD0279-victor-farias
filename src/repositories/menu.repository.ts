import { AppDataSource } from "../database/data-source.js"
import { Menu } from "../database/entities/menu.js"

export default AppDataSource.getRepository(Menu)
