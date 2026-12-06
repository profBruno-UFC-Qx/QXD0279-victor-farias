import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    ManyToMany,
    ManyToOne,
    JoinTable,
} from "typeorm"
import { MenuToMenuItem } from "./menuToMenuItem.js"
import { Tag } from "./tag.js"
import { Category } from "./category.js"

@Entity()
export class MenuItem {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column()
    description!: string

    @Column()
    price!: number

    @OneToMany("MenuToMenuItem", (menuToMenuItem: MenuToMenuItem) => menuToMenuItem.menuItem)
    menuToMenuItems!: MenuToMenuItem[]

    @ManyToMany(() => Tag)
    @JoinTable()
    tags!: Tag[]

    @ManyToOne(() => Category, (category) => category.menuItems, {
        nullable: true,
        onDelete: "SET NULL",
    })
    category!: Category | null
}
