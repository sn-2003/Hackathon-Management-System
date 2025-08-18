import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyPassword, generateToken } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          fullName: true,
          role: true,
          profileImage: true,
          bio: true,
          githubUrl: true,
          linkedinUrl: true,
          portfolioUrl: true,
          location: true,
          phone: true,
          university: true,
          experienceLevel: true,
          isActive: true,
          emailVerified: true,
        },
      })

      if (!user) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
      }

      // Check if account is active
      if (!user.isActive) {
        return NextResponse.json({ error: "Account is deactivated" }, { status: 401 })
      }

      // Verify password
      const isPasswordValid = await verifyPassword(password, user.passwordHash)
      if (!isPasswordValid) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
      }

      // Create a minimal user object with only the fields needed for token generation
      const tokenUser = {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      }

      // Generate JWT token
      const token = generateToken(tokenUser)
      
      // Remove password hash from the user object we'll return
      const { passwordHash: _, ...userWithoutPassword } = user

      return NextResponse.json({
        success: true,
        user: userWithoutPassword,
        token,
        message: "Login successful",
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
