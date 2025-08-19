import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const teamId = Number.parseInt(params.id)
    if (isNaN(teamId)) {
      return NextResponse.json({ error: "Invalid team ID" }, { status: 400 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")

    try {
      // Verify user is team member
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId,
          userId: user.id
        }
      })

      if (!teamMember) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }

      // In a real implementation, you'd have a messages table
      // For now, return placeholder data
      const messages = [
        {
          id: 1,
          userId: user.id,
          userName: user.fullName,
          message: "Welcome to team chat!",
          timestamp: new Date().toISOString(),
          type: 'text'
        }
      ]

      return NextResponse.json({
        success: true,
        data: messages,
        pagination: {
          page,
          limit,
          total: messages.length,
          pages: 1
        }
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching chat messages:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const teamId = Number.parseInt(params.id)
    if (isNaN(teamId)) {
      return NextResponse.json({ error: "Invalid team ID" }, { status: 400 })
    }

    const { message, type = 'text' } = await request.json()

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    try {
      // Verify user is team member
      const teamMember = await prisma.teamMember.findFirst({
        where: {
          teamId,
          userId: user.id
        }
      })

      if (!teamMember) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }

      // In a real implementation, you'd save the message to database
      // and broadcast via WebSocket
      
      const newMessage = {
        id: Date.now(),
        userId: user.id,
        userName: user.fullName,
        message,
        type,
        timestamp: new Date().toISOString()
      }

      // TODO: Broadcast message via WebSocket to team members

      return NextResponse.json({
        success: true,
        data: newMessage,
        message: "Message sent successfully"
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error sending chat message:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}