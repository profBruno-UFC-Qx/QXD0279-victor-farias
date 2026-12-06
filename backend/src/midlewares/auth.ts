import type { Request, Response, NextFunction } from "express"
import type { UserRole } from "../database/entities/user.js"
import TokenService, { type TokenPayload } from "../services/jwt.service.js"

const tokenService = new TokenService()

export interface AuthenticatedRequest extends Request {
    user?: TokenPayload
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Token não fornecido" })
    }

    const token = authHeader.slice(7).trim()
    const payload = tokenService.verifyToken(token)

    if (!payload) {
        return res.status(401).json({ message: "Token inválido ou expirado" })
    }

    req.user = payload
    next()
}

export function authorize(...allowedRoles: UserRole[]) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ message: "Usuário não autenticado" })
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Acesso negado" })
        }

        next()
    }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    if (!req.user) {
        return res.status(401).json({ message: "Usuário não autenticado" })
    }

    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Acesso restrito a administradores" })
    }

    next()
}
