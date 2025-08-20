import { type NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth"
import { submissionUpload, validateSubmissionFiles, getFileUrl } from "@/lib/file-storage"
import { promisify } from 'util'
import { promises as fs } from 'fs'

export async function POST(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const submissionId = Number.parseInt(id)
    if (isNaN(submissionId)) {
      return NextResponse.json({ error: "Invalid submission ID" }, { status: 400 })
    }

    // Verify user owns this submission
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        team: {
          include: {
            members: true
          }
        }
      }
    })

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Check if user is team member
    const isTeamMember = submission.team.members.some(member => member.userId === user.id)
    if (!isTeamMember) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    try {
      // Parse multipart form data
      const formData = await request.formData()
      const files: { [key: string]: File[] } = {}
      
      // Group files by field name
      for (const [key, value] of formData.entries()) {
        if (value instanceof File) {
          if (!files[key]) files[key] = []
          files[key].push(value)
        }
      }

      // Validate files
      const validation = validateSubmissionFiles(files)
      if (!validation.valid) {
        return NextResponse.json({ 
          error: "File validation failed", 
          details: validation.errors 
        }, { status: 400 })
      }

      // Save files and update submission
      const fileUrls: { [key: string]: string[] } = {}
      
      for (const [fieldName, fileArray] of Object.entries(files)) {
        fileUrls[fieldName] = []
        
        for (const file of fileArray) {
          // Save file to disk
          const buffer = Buffer.from(await file.arrayBuffer())
          const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${file.name}`
          const filePath = `public/uploads/submissions/${fileName}`
          
          await fs.writeFile(filePath, buffer)
          fileUrls[fieldName].push(getFileUrl(fileName, 'submissions'))
        }
      }

      // Update submission with file URLs
      const updateData: any = {}
      if (fileUrls.pitch_deck) updateData.pitchDeckUrl = fileUrls.pitch_deck[0]
      if (fileUrls.demo_video) updateData.demoVideoUrl = fileUrls.demo_video[0]
      if (fileUrls.project_files) updateData.projectFilesUrl = fileUrls.project_files[0]

      const updatedSubmission = await prisma.submission.update({
        where: { id: submissionId },
        data: updateData
      })

      return NextResponse.json({
        success: true,
        data: updatedSubmission,
        files: fileUrls
      })
    } catch (error) {
      console.error("File upload error:", error)
      return NextResponse.json({ error: "File upload failed" }, { status: 500 })
    }
  } catch (error) {
    console.error("Error uploading files:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = getUserFromRequest(request)
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const submissionId = Number.parseInt(id)
    if (isNaN(submissionId)) {
      return NextResponse.json({ error: "Invalid submission ID" }, { status: 400 })
    }

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      select: {
        id: true,
        pitchDeckUrl: true,
        demoVideoUrl: true,
        projectFilesUrl: true,
        team: {
          select: {
            members: {
              select: { userId: true }
            }
          }
        }
      }
    })

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    // Check if user is team member
    const isTeamMember = submission.team.members.some(member => member.userId === user.id)
    if (!isTeamMember) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      data: {
        pitchDeckUrl: submission.pitchDeckUrl,
        demoVideoUrl: submission.demoVideoUrl,
        projectFilesUrl: submission.projectFilesUrl
      }
    })
  } catch (error) {
    console.error("Error fetching submission files:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}