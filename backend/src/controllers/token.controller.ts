import TokenService from "../services/jwt.service.ts"

const tokenService = new TokenService()

export async function getToken(req: any, res: any) {
    const token = await tokenService.getToken(req.body.username, req.body.password)

    if (!token) {
        return res.status(401).json({ message: "Usuário ou senha inválidos" })
    }

    return res.json({ token })
}
