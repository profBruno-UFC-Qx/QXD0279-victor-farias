import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm"
import type { Menu } from "./menu.ts"
import type { MenuToMenuItem } from "./menuToMenuItem.ts"

@Entity()
export class Category {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column({ type: "int", default: 0 })
    position!: number

    @ManyToOne("Menu", (menu: Menu) => menu.categories, {
        nullable: true,
        onDelete: "CASCADE",
    })
    menu!: Menu | null

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.category)
    menuToMenuItems!: MenuToMenuItem[]
}
