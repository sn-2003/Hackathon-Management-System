import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const tokenUser = getUserFromRequest(request)
    if (!tokenUser) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    try {
      // Get updated user information
      const user = await prisma.user.findUnique({
        where: { id: tokenUser.id },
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
          skills: true,
          isActive: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
        },
      })

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
      }

      if (!user.isActive) {
        return NextResponse.json({ error: "Account is deactivated" }, { status: 401 })
      }

      return NextResponse.json({
        success: true,
        user,
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Auth verification error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
