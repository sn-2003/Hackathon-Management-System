import { type NextRequest, NextResponse } from "next/server"
import { prisma } from '@/lib/prisma';
import { RegistrationStatus } from '@prisma/client';

// Simple auth check function
async function checkAuth(request: NextRequest) {
  // In a real app, you would validate the session token from the request
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return { error: 'Unauthorized - No token provided', status: 401 };
  }
  
  // For now, we'll just return a mock session
  // In a real app, you would validate the token and get the user from your auth service
  return {
    session: {
      user: {
        id: '1',
        email: 'organizer@example.com',
        name: 'Organizer',
        role: 'ORGANIZER'
      }
    }
  };
}

export async function GET(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const auth = await checkAuth(request);
    if ('error' in auth) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }
    const { session } = auth;

    const hackathonId = parseInt(id);
    if (isNaN(hackathonId)) {
      return NextResponse.json(
        { error: 'Invalid hackathon ID' },
        { status: 400 }
      );
    }

    // Check if the user is an organizer or admin of this hackathon
    const hackathon = await prisma.hackathon.findUnique({
      where: { id: hackathonId },
      include: { organizer: true }
    });

    if (!hackathon) {
      return NextResponse.json(
        { error: 'Hackathon not found' },
        { status: 404 }
      );
    }

    const isOrganizer = hackathon.organizerId === parseInt(session.user.id);
    const isAdmin = session.user.role === 'ADMIN';

    if (!isOrganizer && !isAdmin) {
      return NextResponse.json(
        { error: 'You are not authorized to view participants for this hackathon.' },
        { status: 403 }
      );
    }

    // Get all participants for this hackathon
    const participants = await prisma.registration.findMany({
      where: { hackathonId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
            bio: true,
            githubUrl: true,
            linkedinUrl: true,
            portfolioUrl: true,
            resumeUrl: true,
            skills: true,
            location: true,
            phone: true,
            university: true,
            experienceLevel: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { registeredAt: 'desc' },
    });

    return NextResponse.json({ data: participants });
  } catch (error) {
    console.error('Error fetching participants:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching participants.' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const auth = await checkAuth(request);
    if ('error' in auth) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }
    const { session } = auth;

    const hackathonId = parseInt(id);
    if (isNaN(hackathonId)) {
      return NextResponse.json(
        { error: 'Invalid hackathon ID' },
        { status: 400 }
      );
    }

    const { registration_id, status } = await request.json();

    if (!registration_id || !status) {
      return NextResponse.json(
        { error: 'Registration ID and status are required' },
        { status: 400 }
      );
    }

    // Only allow CHECKED_IN status updates
    if (status !== 'CHECKED_IN') {
      return NextResponse.json(
        { error: 'Only CHECKED_IN status updates are allowed' },
        { status: 400 }
      );
    }

    // Check if the user is an organizer or admin of this hackathon
    const hackathon = await prisma.hackathon.findUnique({
      where: { id: hackathonId },
      include: { organizer: true }
    });

    if (!hackathon) {
      return NextResponse.json(
        { error: 'Hackathon not found' },
        { status: 404 }
      );
    }

    const isOrganizer = hackathon.organizerId === parseInt(session.user.id);
    const isAdmin = session.user.role === 'ADMIN';

    if (!isOrganizer && !isAdmin) {
      return NextResponse.json(
        { error: 'You are not authorized to update participant status for this hackathon.' },
        { status: 403 }
      );
    }

    // Check if the registration exists
    const registration = await prisma.registration.findUnique({
      where: { id: Number(registration_id) },
      include: {
        hackathon: true,
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }

    if (registration.hackathonId !== hackathonId) {
      return NextResponse.json(
        { error: 'Registration does not belong to this hackathon' },
        { status: 400 }
      );
    }

    // Update the registration status to CHECKED_IN
    const updatedRegistration = await prisma.registration.update({
      where: { id: Number(registration_id) },
      data: {
        status: 'CHECKED_IN' as RegistrationStatus,
        // In the current schema, we don't have approvedBy/approvedAt fields
        // We'll just update the status for now
      },
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedRegistration,
    });
  } catch (error) {
    console.error('Error updating participant status:', error);
    return NextResponse.json(
      { error: 'An error occurred while updating participant status.' },
      { status: 500 }
    );
  }
}