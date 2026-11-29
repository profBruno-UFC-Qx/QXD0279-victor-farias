import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import type { MenuToMenuItem } from "./menuToMenuItem.js"

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    firstName!: string

    @Column()
    lastName!: string

    @Column()
    age!: number

    @Column()
    username!: string

    @Column({ select: false })
    password!: string

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.menuItem)
    menuToMenuItems!: MenuToMenuItem[]
}
