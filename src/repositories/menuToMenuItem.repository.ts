import { AppDataSource } from "../database/data-source.js"
import { MenuToMenuItem } from "../database/entities/menuToMenuItem.js"

export default AppDataSource.getRepository(MenuToMenuItem)
