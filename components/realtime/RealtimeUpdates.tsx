"use client"

import { useEffect, useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  Bell, 
  Users, 
  MessageSquare, 
  Trophy, 
  Clock, 
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface RealtimeUpdatesProps {
  hackathonId?: number
  teamId?: number
  className?: string
}

interface Notification {
  id: string
  type: 'announcement' | 'team-message' | 'submission-update' | 'score-update' | 'registration'
  title: string
  message: string
  timestamp: string
  read: boolean
  priority: 'low' | 'normal' | 'high' | 'urgent'
  data?: any
}

export function RealtimeUpdates({ hackathonId, teamId, className }: RealtimeUpdatesProps) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    if (!user) return

    // Initialize WebSocket connection (simplified version)
    // In a real implementation, you'd use Socket.IO client
    const connectWebSocket = () => {
      try {
        // Simulate WebSocket connection
        setIsConnected(true)
        
        // Simulate receiving notifications
        const simulateNotifications = () => {
          const sampleNotifications: Notification[] = [
            {
              id: '1',
              type: 'announcement',
              title: 'New Announcement',
              message: 'Important update about submission guidelines',
              timestamp: new Date().toISOString(),
              read: false,
              priority: 'high'
            },
            {
              id: '2',
              type: 'team-message',
              title: 'Team Message',
              message: 'New message in your team chat',
              timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
              read: false,
              priority: 'normal'
            },
            {
              id: '3',
              type: 'registration',
              title: 'New Registration',
              message: 'Someone joined your hackathon',
              timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
              read: true,
              priority: 'low'
            }
          ]
          
          setNotifications(sampleNotifications)
          setUnreadCount(sampleNotifications.filter(n => !n.read).length)
        }

        // Simulate initial notifications
        setTimeout(simulateNotifications, 1000)

        // Simulate periodic updates
        const interval = setInterval(() => {
          if (Math.random() > 0.7) { // 30% chance of new notification
            const newNotification: Notification = {
              id: Date.now().toString(),
              type: ['announcement', 'team-message', 'submission-update'][Math.floor(Math.random() * 3)] as any,
              title: 'Real-time Update',
              message: 'This is a simulated real-time notification',
              timestamp: new Date().toISOString(),
              read: false,
              priority: 'normal'
            }
            
            setNotifications(prev => [newNotification, ...prev.slice(0, 9)])
            setUnreadCount(prev => prev + 1)
            
            // Show toast for important notifications
            if (newNotification.priority === 'high' || newNotification.priority === 'urgent') {
              toast(newNotification.title, {
                description: newNotification.message,
                action: {
                  label: 'View',
                  onClick: () => setShowNotifications(true)
                }
              })
            }
          }
        }, 30000) // Check every 30 seconds

        return () => {
          clearInterval(interval)
          setIsConnected(false)
        }
      } catch (error) {
        console.error('WebSocket connection error:', error)
        setIsConnected(false)
      }
    }

    const cleanup = connectWebSocket()
    return cleanup
  }, [user, hackathonId, teamId])

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const removeNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
    setUnreadCount(prev => {
      const notification = notifications.find(n => n.id === notificationId)
      return notification && !notification.read ? Math.max(0, prev - 1) : prev
    })
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'announcement': return <Bell className="h-4 w-4" />
      case 'team-message': return <MessageSquare className="h-4 w-4" />
      case 'submission-update': return <Trophy className="h-4 w-4" />
      case 'score-update': return <CheckCircle className="h-4 w-4" />
      case 'registration': return <Users className="h-4 w-4" />
      default: return <Bell className="h-4 w-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50 border-red-200'
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'normal': return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'low': return 'text-gray-600 bg-gray-50 border-gray-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  }

  return (
    <div className={cn("relative", className)}>
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        className="relative"
        onClick={() => setShowNotifications(!showNotifications)}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge 
            className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-red-500 hover:bg-red-500"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Connection Status */}
      <div className={cn(
        "absolute top-0 right-0 w-2 h-2 rounded-full",
        isConnected ? "bg-green-500" : "bg-red-500"
      )} />

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="absolute top-full right-0 mt-2 w-80 max-h-96 bg-white border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button size="sm" variant="ghost" onClick={markAllAsRead}>
                    Mark all read
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setShowNotifications(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id}
                    className={cn(
                      "p-4 hover:bg-accent/50 cursor-pointer transition-colors",
                      !notification.read && "bg-primary/5"
                    )}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        getPriorityColor(notification.priority)
                      )}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm truncate">{notification.title}</p>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-1">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {formatTimeAgo(notification.timestamp)}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              removeNotification(notification.id)
                            }}
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}