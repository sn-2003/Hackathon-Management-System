import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword, generateToken } from "@/lib/auth"
import { UserRole } from "@prisma/client"

export async function POST(request: NextRequest) {
  try {
    const {
      email,
      password,
      full_name,
      role,
      bio,
      github_url,
      linkedin_url,
      portfolio_url,
      location,
      phone,
      university,
      experience_level,
    } = await request.json()

    // Validate required fields
    if (!email || !password || !full_name || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Validate role
    const validRoles = Object.values(UserRole)
    if (!validRoles.includes(role.toUpperCase() as UserRole)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 })
    }

    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      })

      if (existingUser) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 })
      }

      // Hash password
      const hashedPassword = await hashPassword(password)

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          fullName: full_name,
          role: role.toUpperCase() as UserRole,
          bio,
          githubUrl: github_url,
          linkedinUrl: linkedin_url,
          portfolioUrl: portfolio_url,
          location,
          phone,
          university,
          experienceLevel: experience_level,
        },
        select: {
          id: true,
          email: true,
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
          createdAt: true,
        },
      })

      const token = generateToken(user)

      return NextResponse.json(
        {
          success: true,
          user,
          token,
          message: "Account created successfully",
        },
        { status: 201 },
      )
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
