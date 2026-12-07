import bcrypt from "bcrypt"
import { fileURLToPath } from "node:url"
import { AppDataSource } from "./data-source.js"
import { Category } from "./entities/category.js"
import { Menu } from "./entities/menu.js"
import { MenuItem } from "./entities/menuItem.js"
import { MenuStyle } from "./entities/menuStyle.js"
import { MenuToMenuItem } from "./entities/menuToMenuItem.js"
import { Tag } from "./entities/tag.js"
import { User, type UserRole } from "./entities/user.js"

interface SeedUser {
    firstName: string
    lastName: string
    email: string
    username: string
    password: string
    role: UserRole
}

const DEFAULT_USERS: SeedUser[] = [
    {
        firstName: "Admin",
        lastName: "Sistema",
        email: "admin@restaurante.com",
        username: "admin",
        password: "admin123",
        role: "admin",
    },
    {
        firstName: "Marina",
        lastName: "Moderadora",
        email: "moderador@restaurante.com",
        username: "moderador",
        password: "mod123",
        role: "moderator",
    },
    {
        firstName: "Carlos",
        lastName: "Chef",
        email: "cozinha@restaurante.com",
        username: "cozinha",
        password: "cozinha123",
        role: "kitchen",
    },
]

export async function seedDatabase(
    options: { syncDefaultCredentials?: boolean } = {},
): Promise<void> {
    const userRepo = AppDataSource.getRepository(User)
    const categoryRepo = AppDataSource.getRepository(Category)
    const tagRepo = AppDataSource.getRepository(Tag)
    const menuStyleRepo = AppDataSource.getRepository(MenuStyle)
    const menuItemRepo = AppDataSource.getRepository(MenuItem)
    const menuRepo = AppDataSource.getRepository(Menu)
    const menuToMenuItemRepo = AppDataSource.getRepository(MenuToMenuItem)

    for (const userData of DEFAULT_USERS) {
        const existing = await userRepo.findOneBy({ username: userData.username })
        if (!existing) {
            const user = new User()
            user.firstName = userData.firstName
            user.lastName = userData.lastName
            user.email = userData.email
            user.username = userData.username
            user.password = await bcrypt.hash(userData.password, 10)
            user.role = userData.role
            await userRepo.save(user)
        } else if (existing.role !== userData.role || options.syncDefaultCredentials) {
            existing.role = userData.role
            if (options.syncDefaultCredentials) {
                existing.password = await bcrypt.hash(userData.password, 10)
            }
            await userRepo.save(existing)
        }
    }

    const existingMenus = await menuRepo.count()
    const existingItems = await menuItemRepo.count()

    if (existingMenus > 0 || existingItems > 0) {
        return
    }

    const tags = await tagRepo.save([
        tagRepo.create({ name: "Vegetariano" }),
        tagRepo.create({ name: "Sem Glúten" }),
        tagRepo.create({ name: "Chef Recomenda" }),
        tagRepo.create({ name: "Artesanal" }),
    ])

    const [vegetariano, semGluten, chefRecomenda, artesanal] = tags

    const [estiloClassico, estiloNoite] = await menuStyleRepo.save([
        menuStyleRepo.create({ primaryColor: "#1e293b", secondaryColor: "#0f766e" }),
        menuStyleRepo.create({ primaryColor: "#7c2d12", secondaryColor: "#b45309" }),
    ])

    const items = await menuItemRepo.save([
        menuItemRepo.create({
            name: "Bruschetta Italiana",
            description:
                "Pão italiano tostado com tomate confit, manjericão fresco e azeite extravirgem.",
            price: 26,
            tags: vegetariano && artesanal ? [vegetariano, artesanal] : [],
        }),
        menuItemRepo.create({
            name: "Risoto de Cogumelos",
            description:
                "Arroz arbóreo cremoso com mix de cogumelos frescos, parmesão e azeite trufado.",
            price: 62,
            tags:
                vegetariano && semGluten && chefRecomenda
                    ? [vegetariano, semGluten, chefRecomenda]
                    : [],
        }),
        menuItemRepo.create({
            name: "Filé Mignon ao Molho de Vinho",
            description:
                "Medalhão grelhado no ponto do chef com purê de batata baroa e legumes salteados.",
            price: 78,
            tags: semGluten && chefRecomenda ? [semGluten, chefRecomenda] : [],
        }),
        menuItemRepo.create({
            name: "Suco de Laranja Natural",
            description: "Espremido na hora, 350ml, sem adição de açúcar.",
            price: 14,
            tags: vegetariano && semGluten ? [vegetariano, semGluten] : [],
        }),
        menuItemRepo.create({
            name: "Limonada Suíça com Hortelã",
            description: "Refrescante limonada batida com folhas frescas de hortelã.",
            price: 16,
            tags: vegetariano && semGluten ? [vegetariano, semGluten] : [],
        }),
        menuItemRepo.create({
            name: "Tiramisu da Casa",
            description: "Clássico italiano com creme de mascarpone, café espresso e cacau belga.",
            price: 28,
            tags: artesanal && chefRecomenda ? [artesanal, chefRecomenda] : [],
        }),
    ])

    const [bruschetta, risoto, fileMignon, suco, limonada, tiramisu] = items

    const [menuAlmoco, menuJantar] = await menuRepo.save([
        menuRepo.create({
            name: "Cardápio de Almoço",
            menu_date: "2026-12-06",
            menuStyle: estiloClassico ?? null,
        }),
        menuRepo.create({
            name: "Cardápio Especial de Jantar",
            menu_date: "2026-12-06",
            menuStyle: estiloNoite ?? null,
        }),
    ])

    if (menuAlmoco) {
        const [entradas, principais, bebidas, sobremesas] = await categoryRepo.save([
            categoryRepo.create({ name: "Entradas", position: 0, menu: menuAlmoco }),
            categoryRepo.create({ name: "Pratos Principais", position: 1, menu: menuAlmoco }),
            categoryRepo.create({ name: "Bebidas", position: 2, menu: menuAlmoco }),
            categoryRepo.create({ name: "Sobremesas", position: 3, menu: menuAlmoco }),
        ])

        const entries: Array<[MenuItem | undefined, Category | undefined]> = [
            [bruschetta, entradas],
            [risoto, principais],
            [suco, bebidas],
            [tiramisu, sobremesas],
        ]

        const almocoLinks: MenuToMenuItem[] = []
        entries.forEach(([item, category], index) => {
            if (item) {
                almocoLinks.push(
                    menuToMenuItemRepo.create({
                        menu: menuAlmoco,
                        menuItem: item,
                        category: category ?? null,
                        price: item.price,
                        position: index,
                    }),
                )
            }
        })
        await menuToMenuItemRepo.save(almocoLinks)
    }

    if (menuJantar) {
        const [entradas, principais, bebidas, sobremesas] = await categoryRepo.save([
            categoryRepo.create({ name: "Entradas", position: 0, menu: menuJantar }),
            categoryRepo.create({ name: "Pratos Principais", position: 1, menu: menuJantar }),
            categoryRepo.create({ name: "Bebidas", position: 2, menu: menuJantar }),
            categoryRepo.create({ name: "Sobremesas", position: 3, menu: menuJantar }),
        ])

        const entries: Array<[MenuItem | undefined, Category | undefined]> = [
            [bruschetta, entradas],
            [fileMignon, principais],
            [risoto, principais],
            [limonada, bebidas],
            [tiramisu, sobremesas],
        ]

        const jantarLinks: MenuToMenuItem[] = []
        entries.forEach(([item, category], index) => {
            if (item) {
                jantarLinks.push(
                    menuToMenuItemRepo.create({
                        menu: menuJantar,
                        menuItem: item,
                        category: category ?? null,
                        price: item.price,
                        position: index,
                    }),
                )
            }
        })
        await menuToMenuItemRepo.save(jantarLinks)
    }
}

const isDirectExecution = process.argv[1] === fileURLToPath(import.meta.url)

if (isDirectExecution) {
    AppDataSource.initialize()
        .then(async () => {
            await seedDatabase({ syncDefaultCredentials: true })
            console.log("Seed concluído com sucesso!")
            await AppDataSource.destroy()
        })
        .catch((error) => {
            console.error("Erro ao executar seed:", error)
            process.exit(1)
        })
}
