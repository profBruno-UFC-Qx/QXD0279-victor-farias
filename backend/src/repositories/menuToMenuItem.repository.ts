import { AppDataSource } from "../database/data-source.ts"
import { MenuToMenuItem } from "../database/entities/menuToMenuItem.ts"

export default AppDataSource.getRepository(MenuToMenuItem)
