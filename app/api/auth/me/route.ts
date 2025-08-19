import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const tokenUser = getUserFromRequest(request)
    if (!tokenUser) {
      console.log('No valid token user found in request')
      return NextResponse.json(
        { error: "Authentication required" }, 
        { status: 401 }
      )
    }

    console.log('Token user found:', { id: tokenUser.id, email: tokenUser.email })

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
      console.error('User not found in database for ID:', tokenUser.id)
      return NextResponse.json(
        { 
          success: false,
          error: "User account not found" 
        }, 
        { status: 404 }
      )
    }

    if (!user.isActive) {
      console.log('User account is deactivated:', user.email)
      return NextResponse.json(
        { 
          success: false,
          error: "Account is deactivated" 
        }, 
        { status: 403 }
      )
    }

    console.log('Successfully retrieved user:', { id: user.id, email: user.email })
    return NextResponse.json({
      success: true,
      user,
    })
  } catch (error) {
    console.error("Error in auth/me:", error)
    return NextResponse.json(
      { 
        success: false,
        error: "Internal server error" 
      }, 
      { status: 500 }
    )
  }
}
