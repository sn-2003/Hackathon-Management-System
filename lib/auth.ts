import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import type { NextRequest } from "next/server"
import type { User as UserType } from "@/lib/types"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 12)
}

export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword)
}

export const generateToken = (user: UserType): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  )
}

export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export const getTokenFromRequest = (req: NextRequest): string | null => {
  const authHeader = req.headers.get("authorization")
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7)
  }
  return null
}

export const getUserFromRequest = (req: NextRequest): any => {
  const token = getTokenFromRequest(req)
  if (!token) return null
  return verifyToken(token)
}

export const requireAuth = (handler: Function) => {
  return async (req: any, res: any) => {
    const user = getUserFromRequest(req)
    if (!user) {
      return res.status(401).json({ error: "Authentication required" })
    }
    ;(req as any).user = user
    return handler(req, res)
  }
}

export const requireRole = (roles: string[]) => {
  return (handler: Function) => {
    return async (req: any, res: any) => {
      const user = getUserFromRequest(req)
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ error: "Insufficient permissions" })
      }
      ;(req as any).user = user
      return handler(req, res)
    }
  }
}
