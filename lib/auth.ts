import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"
import type { NextRequest } from "next/server"
import type { User, UserRole } from "@prisma/client"

declare module 'jsonwebtoken' {
  interface JwtPayload {
    id: number;
    email: string;
    role: string;
    fullName: string;
  }
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 12)
}

export const verifyPassword = async (password: string, hashedPassword: string): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword)
}

// Define a minimal user type for token generation
type TokenUser = {
  id: number;
  email: string;
  role: UserRole;
  fullName: string;
}

export const generateToken = (user: TokenUser): string => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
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
  try {
    const token = getTokenFromRequest(req)
    if (!token) {
      console.log('No token found in request')
      return null
    }
    
    const decoded = verifyToken(token)
    if (!decoded) {
      console.log('Invalid or expired token')
      return null
    }
    
    // Ensure the decoded token has the required fields
    if (!decoded.id || !decoded.email) {
      console.log('Token missing required fields', decoded)
      return null
    }
    
    return decoded
  } catch (error) {
    console.error('Error in getUserFromRequest:', error)
    return null
  }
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
