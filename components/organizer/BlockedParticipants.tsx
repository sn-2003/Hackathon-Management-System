'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { CalendarIcon, Loader2, ShieldAlert, ShieldCheck, UserX, Search } from 'lucide-react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export interface BlockedParticipant {
  id: number
  userId: number
  user: {
    id: number
    fullName: string
    email: string
    profileImage: string | null
  }
  reason: string | null
  isPermanent: boolean
  blockedUntil: Date | null
  blockedAt: Date
  blockedByUser: {
    id: number
    fullName: string
  }
}

export function BlockedParticipants({ hackathonId }: { hackathonId: number }) {
  const [blocked, setBlocked] = useState<BlockedParticipant[]>([])
  const [loading, setLoading] = useState(true)
  const [showBlockDialog, setShowBlockDialog] = useState(false)
  const [blocking, setBlocking] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    reason: '',
    isPermanent: false,
    blockedUntil: null as Date | null
  })

  useEffect(() => {
    fetchBlockedParticipants()
  }, [hackathonId])

  const fetchBlockedParticipants = async () => {
    try {
      const response = await fetch(`/api/organizer/hackathons/${hackathonId}/blocked-participants`)
      const data = await response.json()
      if (data.success) {
        setBlocked(data.data)
      }
    } catch (error) {
      console.error('Error fetching blocked participants:', error)
      toast.error('Failed to load blocked participants')
    } finally {
      setLoading(false)
    }
  }

  const handleBlockParticipant = async (e: React.FormEvent) => {
    e.preventDefault()
    setBlocking(true)

    try {
      // First, find the user by email
      const userResponse = await fetch(`/api/users?email=${encodeURIComponent(formData.email)}`)
      const userData = await userResponse.json()
      
      if (!userData.success || !userData.data) {
        throw new Error('User not found')
      }

      const userId = userData.data.id
      
      const response = await fetch(`/api/organizer/hackathons/${hackathonId}/blocked-participants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          reason: formData.reason || undefined,
          isPermanent: formData.isPermanent,
          blockedUntil: formData.isPermanent ? null : formData.blockedUntil?.toISOString()
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success('Participant blocked successfully')
        setShowBlockDialog(false)
        setFormData({
          email: '',
          reason: '',
          isPermanent: false,
          blockedUntil: null
        })
        fetchBlockedParticipants()
      } else {
        throw new Error(data.error || 'Failed to block participant')
      }
    } catch (error) {
      console.error('Error blocking participant:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to block participant')
    } finally {
      setBlocking(false)
    }
  }

  const handleUnblock = async (userId: number) => {
    if (!confirm('Are you sure you want to unblock this participant?')) return

    try {
      const response = await fetch(`/api/organizer/hackathons/${hackathonId}/blocked-participants?userId=${userId}`, {
        method: 'DELETE',
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success('Participant unblocked successfully')
        fetchBlockedParticipants()
      } else {
        throw new Error(data.error || 'Failed to unblock participant')
      }
    } catch (error) {
      console.error('Error unblocking participant:', error)
      toast.error('Failed to unblock participant')
    }
  }

  const filteredBlocked = blocked.filter(blockedUser => 
    blockedUser.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    blockedUser.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (blockedUser.reason && blockedUser.reason.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Blocked Participants</h3>
        <Dialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
          <DialogTrigger asChild>
            <Button size="sm">
              <UserX className="mr-2 h-4 w-4" />
              Block Participant
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Block Participant</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleBlockParticipant} className="space-y-4">
              <div className="space-y-2">
                <Label>Participant Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="Enter participant's email"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Reason (Optional)</Label>
                <Input
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  placeholder="Reason for blocking"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPermanent"
                    checked={formData.isPermanent}
                    onChange={(e) => setFormData({
                      ...formData,
                      isPermanent: e.target.checked,
                      blockedUntil: e.target.checked ? null : formData.blockedUntil
                    })}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isPermanent" className="!m-0">
                    Block Permanently
                  </Label>
                </div>
              </div>

              {!formData.isPermanent && (
                <div className="space-y-2">
                  <Label>Block Until</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.blockedUntil && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.blockedUntil ? (
                          format(formData.blockedUntil, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.blockedUntil || undefined}
                        onSelect={(date) => date && setFormData({...formData, blockedUntil: date})}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowBlockDialog(false)}
                  disabled={blocking}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={blocking}>
                  {blocking ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Blocking...
                    </>
                  ) : (
                    'Block Participant'
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search blocked participants..."
            className="pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : filteredBlocked.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? 'No matching blocked participants found' : 'No participants are currently blocked'}
          </div>
        ) : (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participant</TableHead>
                  <TableHead>Blocked By</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Blocked On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBlocked.map((blockedUser) => (
                  <TableRow key={blockedUser.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={blockedUser.user.profileImage || ''} alt={blockedUser.user.fullName} />
                          <AvatarFallback>
                            {blockedUser.user.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium truncate">{blockedUser.user.fullName}</p>
                          <p className="text-sm text-muted-foreground truncate">{blockedUser.user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <span>{blockedUser.blockedByUser.fullName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {blockedUser.reason || 'No reason provided'}
                    </TableCell>
                    <TableCell>
                      {format(new Date(blockedUser.blockedAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      {blockedUser.isPermanent ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <ShieldAlert className="h-3 w-3 mr-1" />
                          Permanently Blocked
                        </span>
                      ) : blockedUser.blockedUntil && new Date(blockedUser.blockedUntil) > new Date() ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          Blocked until {format(new Date(blockedUser.blockedUntil), 'MMM d, yyyy')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <ShieldCheck className="h-3 w-3 mr-1" />
                          Active
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUnblock(blockedUser.userId)}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                      >
                        Unblock
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  )
}
