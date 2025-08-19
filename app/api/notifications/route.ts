import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { sendEmail, sendBulkEmails } from "@/lib/email"

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const unreadOnly = searchParams.get("unread") === "true"

    try {
      // Get user notifications (simplified - in real app you'd have a notifications table)
      const notifications = await prisma.announcement.findMany({
        where: {
          hackathon: {
            registrations: {
              some: {
                userId: user.id
              }
            }
          }
        },
        include: {
          hackathon: {
            select: {
              title: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit,
        skip: (page - 1) * limit
      })

      const total = await prisma.announcement.count({
        where: {
          hackathon: {
            registrations: {
              some: {
                userId: user.id
              }
            }
          }
        }
      })

      return NextResponse.json({
        success: true,
        data: notifications,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      })
    } catch (prismaError) {
      console.error("Prisma error:", prismaError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error fetching notifications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { type, recipients, subject, message, hackathonId } = await request.json()

    if (!type || !recipients || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    try {
      // Send bulk emails
      const emailResults = await sendBulkEmails(
        recipients.map((email: string) => ({
          email,
          data: { user: { fullName: 'Participant' }, hackathon: { title: subject }, message }
        })),
        type,
        subject
      )

      // Log notification in database (you might want to create a notifications table)
      if (hackathonId) {
        await prisma.announcement.create({
          data: {
            hackathonId: parseInt(hackathonId),
            title: subject,
            content: message,
            priority: 'NORMAL'
          }
        })
      }

      const successCount = emailResults.filter(r => r.success).length
      const failureCount = emailResults.length - successCount

      return NextResponse.json({
        success: true,
        data: {
          sent: successCount,
          failed: failureCount,
          results: emailResults
        },
        message: `Notification sent to ${successCount} recipients${failureCount > 0 ? `, ${failureCount} failed` : ''}`
      })
    } catch (error) {
      console.error("Error sending notifications:", error)
      return NextResponse.json({ error: "Failed to send notifications" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error processing notification request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}