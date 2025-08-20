"use client"

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { 
  MessageSquare, 
  Send, 
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  Paperclip,
  Image,
  File
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface TeamChatProps {
  teamId: number
  team?: any
  className?: string
}

interface ChatMessage {
  id: string
  userId: number
  userName: string
  userAvatar?: string
  message: string
  timestamp: string
  type: 'text' | 'file' | 'image' | 'system'
  fileUrl?: string
  fileName?: string
  edited?: boolean
  read: boolean
  reactions?: { emoji: string, users: number[] }[]
  emoji?: string
  users?: number[]
}

export function TeamChat({ teamId, team, className }: TeamChatProps) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [isTyping, setIsTyping] = useState<string[]>([])
  const [onlineMembers, setOnlineMembers] = useState<number[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Initialize chat connection
    initializeChat()
    
    // Load chat history
    loadChatHistory()
    
    return () => {
      // Cleanup WebSocket connection
      setIsConnected(false)
    }
  }, [teamId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const initializeChat = () => {
    // Simulate WebSocket connection for real-time chat
    setIsConnected(true)
    
    // Simulate online members
    if (team?.members) {
      setOnlineMembers(team.members.slice(0, Math.ceil(team.members.length / 2)).map((m: any) => m.userId))
    }

    // Simulate periodic typing indicators
    const typingInterval = setInterval(() => {
      if (Math.random() > 0.8) {
        const randomMember = team?.members?.[Math.floor(Math.random() * team.members.length)]
        if (randomMember && randomMember.userId !== user?.id) {
          setIsTyping([randomMember.user?.fullName || randomMember.name])
          setTimeout(() => setIsTyping([]), 3000)
        }
      }
    }, 10000)

    return () => clearInterval(typingInterval)
  }

  const loadChatHistory = () => {
    // Simulate loading chat history
    const sampleMessages: ChatMessage[] = [
      {
        id: '1',
        userId: team?.leaderId || 1,
        userName: team?.leader?.fullName || 'Team Leader',
        message: 'Welcome to our team chat! Let\'s discuss our project ideas here.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        type: 'text',
        read: true,
        emoji: '',
        users: []
      },
      {
        id: '2',
        userId: team?.members?.[1]?.userId || 2,
        userName: team?.members?.[1]?.user?.fullName || 'Team Member',
        message: 'Great! I\'ve been thinking about using React and Node.js for our project.',
        timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
        type: 'text',
        read: true,
        emoji: '',
        users: []
      },
      {
        id: '3',
        userId: 0,
        userName: 'System',
        message: 'Alice joined the team',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        type: 'system',
        read: true,
        emoji: '',
        users: []
      }
    ]
    
    setMessages(sampleMessages)
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !user) return

    const message: ChatMessage = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.fullName,
      userAvatar: user.profileImage || undefined,
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
      type: 'text',
      read: false,
      emoji: '',
      users: []
    }

    // Add message optimistically
    setMessages(prev => [...prev, message])
    setNewMessage('')

    try {
      // In a real implementation, send via WebSocket
      // await sendWebSocketMessage(message)
      
      // Simulate message delivery
      setTimeout(() => {
        setMessages(prev => 
          prev.map(m => m.id === message.id ? { ...m, read: true } : m)
        )
      }, 1000)
    } catch (error) {
      toast.error('Failed to send message')
      // Remove message on error
      setMessages(prev => prev.filter(m => m.id !== message.id))
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
  }

  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'file': return <File className="h-4 w-4" />
      case 'image': return <Image className="h-4 w-4" />
      case 'system': return <AlertCircle className="h-4 w-4" />
      default: return null
    }
  }

  return (
    <Card className={cn("flex flex-col h-96", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Team Chat
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isConnected ? "bg-green-500" : "bg-red-500"
            )} />
            <span className="text-xs text-muted-foreground">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        {/* Online Members */}
        {team?.members && (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div className="flex -space-x-2">
              {team.members.slice(0, 4).map((member: any) => (
                <Avatar 
                  key={member.id} 
                  className={cn(
                    "w-6 h-6 border-2 border-white",
                    onlineMembers.includes(member.userId) ? "ring-2 ring-green-500" : ""
                  )}
                >
                  <AvatarImage src={member.user?.profileImage} />
                  <AvatarFallback className="text-xs">
                    {(member.user?.fullName || member.name).charAt(0)}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {onlineMembers.length} online
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <ScrollArea className="flex-1 px-4">
          <div className="space-y-4 py-4">
            {messages.map((message) => (
              <div 
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.userId === user?.id ? "flex-row-reverse" : "flex-row"
                )}
              >
                {message.type !== 'system' && (
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src={message.userAvatar} />
                    <AvatarFallback className="text-xs">
                      {message.userName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                )}
                
                <div className={cn(
                  "flex flex-col max-w-[70%]",
                  message.userId === user?.id ? "items-end" : "items-start"
                )}>
                  {message.type !== 'system' && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        {message.userName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatMessageTime(message.timestamp)}
                      </span>
                    </div>
                  )}
                  
                  <div className={cn(
                    "rounded-lg px-3 py-2 text-sm",
                    message.type === 'system' 
                      ? "bg-muted text-muted-foreground text-center w-full py-1 px-2 text-xs"
                      : message.userId === user?.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                  )}>
                    {message.type === 'system' && (
                      <div className="flex items-center justify-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {message.message}
                      </div>
                    )}
                    
                    {message.type === 'text' && (
                      <p className="whitespace-pre-wrap break-words">{message.message}</p>
                    )}
                    
                    {(message.type === 'file' || message.type === 'image') && (
                      <div className="flex items-center gap-2">
                        {getMessageIcon(message.type)}
                        <span>{message.fileName}</span>
                      </div>
                    )}
                  </div>
                  
                  {message.edited && (
                    <span className="text-xs text-muted-foreground mt-1">edited</span>
                  )}
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
                <span>{isTyping.join(', ')} {isTyping.length === 1 ? 'is' : 'are'} typing...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="flex-shrink-0">
              <Paperclip className="h-4 w-4" />
            </Button>
            
            <Input
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-1"
              disabled={!isConnected}
            />
            
            <Button 
              size="sm" 
              onClick={sendMessage}
              disabled={!newMessage.trim() || !isConnected}
              className="flex-shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          {!isConnected && (
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3" />
              <span>Reconnecting to chat...</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}