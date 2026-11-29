import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import type { Menu } from "./menu.js"

@Entity()
export class MenuStyle {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    primaryColor!: string

    @Column()
    secondaryColor!: string

    @OneToMany("Menu", (menu: Menu) => menu.menuStyle)
    menus!: Menu[]
}
