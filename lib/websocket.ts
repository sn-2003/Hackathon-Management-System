import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { NextApiRequest } from 'next'
import { Socket as NetSocket } from 'net'
import { getUserFromRequest } from './auth'

interface SocketServer extends HTTPServer {
  io?: SocketIOServer | undefined
}

interface SocketWithIO extends NetSocket {
  server: SocketServer
}

interface NextApiResponseWithSocket extends NextApiRequest {
  socket: SocketWithIO
}

export const initializeWebSocket = (server: HTTPServer) => {
  if (!(server as SocketServer).io) {
    console.log('Initializing Socket.IO server...')
    
    const io = new SocketIOServer(server, {
      path: '/api/socket',
      addTrailingSlash: false,
      cors: {
        origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
        methods: ['GET', 'POST']
      }
    })

    // Authentication middleware
    io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token
        if (!token) {
          return next(new Error('Authentication error'))
        }

        // Verify token (you'll need to implement this based on your auth system)
        // const user = await verifySocketToken(token)
        // socket.userId = user.id
        // socket.userRole = user.role
        
        next()
      } catch (error) {
        next(new Error('Authentication error'))
      }
    })

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id)

      // Join hackathon rooms
      socket.on('join-hackathon', (hackathonId: string) => {
        socket.join(`hackathon-${hackathonId}`)
        console.log(`Socket ${socket.id} joined hackathon-${hackathonId}`)
      })

      // Join team rooms
      socket.on('join-team', (teamId: string) => {
        socket.join(`team-${teamId}`)
        console.log(`Socket ${socket.id} joined team-${teamId}`)
      })

      // Handle team chat messages
      socket.on('team-message', (data: { teamId: string, message: string, userId: number }) => {
        io.to(`team-${data.teamId}`).emit('new-team-message', {
          ...data,
          timestamp: new Date().toISOString(),
          id: Math.random().toString(36).substr(2, 9)
        })
      })

      // Handle hackathon announcements
      socket.on('hackathon-announcement', (data: { hackathonId: string, announcement: any }) => {
        io.to(`hackathon-${data.hackathonId}`).emit('new-announcement', data.announcement)
      })

      // Handle submission updates
      socket.on('submission-update', (data: { hackathonId: string, teamId: string, submission: any }) => {
        io.to(`hackathon-${data.hackathonId}`).emit('submission-updated', data)
        io.to(`team-${data.teamId}`).emit('team-submission-updated', data.submission)
      })

      // Handle judging updates
      socket.on('score-update', (data: { hackathonId: string, submissionId: string, score: any }) => {
        io.to(`hackathon-${data.hackathonId}`).emit('score-updated', data)
      })

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id)
      })
    })

    ;(server as SocketServer).io = io
  }
  
  return (server as SocketServer).io
}

export const getIO = (server: HTTPServer): SocketIOServer | undefined => {
  return (server as SocketServer).io
}