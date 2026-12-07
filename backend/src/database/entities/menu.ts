import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm"
import { MenuToMenuItem } from "./menuToMenuItem.js"
import { MenuStyle } from "./menuStyle.js"
import type { Category } from "./category.js"

@Entity()
export class Menu {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column()
    menu_date!: string

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.menu, {
        cascade: true,
    })
    menuToMenuItems!: MenuToMenuItem[]

    @OneToMany("Category", (category: Category) => category.menu)
    categories!: Category[]

    @ManyToOne(() => MenuStyle, (menuStyle) => menuStyle.menus, {
        nullable: true,
        onDelete: "SET NULL",
    })
    menuStyle!: MenuStyle | null
}
