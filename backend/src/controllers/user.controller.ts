import { User } from "../database/entities/user.ts"
import UserService from "../services/user.service.ts"

const userService = new UserService()

export async function getUsers(req: any, res: any) {
    const users = await userService.getUsers(res.locals.query)

    return res.json({ users })
}

export async function getUserById(req: any, res: any) {
    try {
        const user = await userService.getUserById(req.params.id)

        if (user === null) return res.status(404).json({ message: "User not found" })

        return res.json(user)
    } catch (e) {
        console.log(e)
        return res.status(500).json("Internal Server Error")
    }
}

export async function postUser(req: any, res: any) {
    const user = new User()
    user.firstName = req.body.firstName
    user.lastName = req.body.lastName
    user.email = req.body.email
    user.username = req.body.username
    user.password = req.body.password
    if (req.body.role !== undefined) {
        user.role = req.body.role
    }

    const userDB = await userService.postUser(user)

    return res.status(201).json(userDB)
}

export async function putUserById(req: any, res: any) {
    try {
        const user = await userService.putUserById(req.params.id, req.body)

        if (user === null) return res.status(404).send({ message: "user not found" })

        return res.json(user)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function patchUserById(req: any, res: any) {
    try {
        const user = await userService.patchUserById(req.params.id, req.body)

        if (user === null) return res.status(404).send({ message: "user not found" })

        return res.json(user)
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}

export async function deleteUserById(req: any, res: any) {
    try {
        const result = await userService.deleteUserById(req.params.id)

        if (!result) return res.status(404).json({ message: "user not found" })

        return res.json({ message: "User deleted" })
    } catch (e) {
        console.error(e)
        return res.status(500).json({ message: "Internal Server Error" })
    }
}
