"use client"

import { useState, useCallback } from 'react'
import type { ReactNode } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { uploadFileToSupabase } from '@/lib/supabase-upload'

type FileStatus = 'pending' | 'uploading' | 'completed' | 'error'

interface UploadFile {
  file: File
  fieldName: string
  status: FileStatus
  progress: number
  error?: string
  url?: string
}

interface FileUploadProps {
  submissionId: string | number
  existingFiles?: {
    pitchDeckUrl?: string
    demoVideoUrl?: string
    projectFilesUrl?: string
  }
  onUploadComplete?: (files: Array<{ url: string; fieldName: string }>) => void
}

import { 
  Upload, 
  File, 
  Image, 
  Video, 
  Archive, 
  X, 
  CheckCircle, 
  AlertCircle,
  Download,
  Eye
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export function FileUpload({ submissionId, existingFiles, onUploadComplete }: FileUploadProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [githubUrl, setGithubUrl] = useState('')

  const getFileIcon = (file: File): ReactNode => {
    if (file.type.startsWith('image/')) return <Image className="h-4 w-4" />
    if (file.type.startsWith('video/')) return <Video className="h-4 w-4" />
    if (file.type.includes('pdf')) return <File className="h-4 w-4" />
    if (file.type.includes('zip') || file.type.includes('rar') || file.type.includes('tar')) {
      return <Archive className="h-4 w-4" />
    }
    return <File className="h-4 w-4" />
  }

  const getFieldName = (file: File): string => {
    if (file.type.startsWith('image/')) {
      return 'screenshot'
    }
    if (file.type.includes('pdf') || file.type.includes('powerpoint') || file.type.includes('presentation')) {
      return 'pitch_deck'
    }
    if (file.type.startsWith('video/')) {
      return 'demo_video'
    }
    if (file.type.includes('zip') || file.type.includes('rar') || file.type.includes('tar')) {
      return 'project_files'
    }
    return 'other'
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadFiles(prev => [
      ...prev,
      ...acceptedFiles.map(file => ({
        file,
        fieldName: getFieldName(file),
        status: 'pending' as const,
        progress: 0,
        error: ''
      }))
    ])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.avi', '.webm'],
      'application/pdf': ['.pdf'],
      'application/zip': ['.zip'],
      'application/x-rar-compressed': ['.rar'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 10
  })

  const removeFile = (index: number) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index))
  }

  const uploadFilesToServer = async () => {
    if ((!uploadFiles || uploadFiles.length === 0) && !githubUrl) return []

    setIsUploading(true)
    const results: Array<{
      fieldName: string
      fileName: string
      fileType: string
      fileSize: number
      url: string
      path: string
    }> = []
    
    let hasError = false

    // Upload files to Supabase
    for (let i = 0; i < uploadFiles.length; i++) {
      const uploadFile = uploadFiles[i]
      
      // Skip already uploaded files
      if (uploadFile.status === 'completed') continue
      
      try {
        // Update status to uploading
        setUploadFiles(prev => prev.map((f, idx) => 
          idx === i ? { ...f, status: 'uploading' } : f
        ))
        
        // Upload file to Supabase
        const { url, path, error } = await uploadFileToSupabase(
          uploadFile.file,
          `submissions/${submissionId}`
        )
        
        if (error) throw error
        
        // Update status to completed
        setUploadFiles(prev => prev.map((f, idx) => 
          idx === i ? { ...f, status: 'completed', url } : f
        ))
        
        results.push({
          fieldName: uploadFile.fieldName,
          fileName: uploadFile.file.name,
          fileType: uploadFile.file.type,
          fileSize: uploadFile.file.size,
          url,
          path
        })
      } catch (error: any) {
        console.error('Error uploading file:', error)
        hasError = true
        setUploadFiles(prev => prev.map((f, idx) => 
          idx === i ? { 
            ...f, 
            status: 'error' as const, 
            error: error.message || 'Failed to upload file' 
          } : f
        ))
      }
    }

    // Save GitHub URL if provided and no errors occurred
    if (githubUrl && !hasError) {
      try {
        const response = await fetch(`/api/submissions/${submissionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ github_url: githubUrl })
        })
        if (!response.ok) throw new Error('Failed to save GitHub URL')
      } catch (error) {
        console.error('Error saving GitHub URL:', error)
      }
    }

    setIsUploading(false)
    return results
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFieldDisplayName = (fieldName: string) => {
    const names: Record<string, string> = {
      screenshot: 'Screenshot',
      document: 'Document',
      video: 'Video',
      archive: 'Download',
      other: 'File'
    }
    return names[fieldName] || fieldName
  }
  

  return (
    <div className="space-y-6">
      {/* Existing Files */}
      {existingFiles && Object.values(existingFiles).some(url => url) && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Uploaded Files</h3>
            <div className="space-y-3">
              {existingFiles.pitchDeckUrl && (
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <File className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Pitch Deck</p>
                      <p className="text-sm text-muted-foreground">PDF Document</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={existingFiles.pitchDeckUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={existingFiles.pitchDeckUrl} download>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              )}
              
              {existingFiles.demoVideoUrl && (
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Video className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="font-medium">Demo Video</p>
                      <p className="text-sm text-muted-foreground">Video File</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={existingFiles.demoVideoUrl} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={existingFiles.demoVideoUrl} download>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              )}
              
              {existingFiles.projectFilesUrl && (
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Archive className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="font-medium">Project Files</p>
                      <p className="text-sm text-muted-foreground">Archive File</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={existingFiles.projectFilesUrl} download>
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* GitHub Repo Link */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-700">
            GitHub Repository URL (optional)
          </label>
          <input
            id="githubUrl"
            type="url"
            placeholder="https://github.com/username/repo"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            disabled={isUploading}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Link to your project's GitHub repository
        </p>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            OR Upload Files
          </span>
        </div>
      </div>

      {/* File Upload Area */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25',
              'hover:border-primary/50 hover:bg-primary/5'
            )}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center space-y-2">
              <Upload className="h-10 w-10 text-muted-foreground" />
              <div className="text-sm text-muted-foreground">
                {isDragActive ? (
                  <p>Drop the files here</p>
                ) : (
                  <p>
                    <span className="font-medium text-primary">Click to upload</span> or drag and drop
                  </p>
                )}
                <p className="text-xs mt-1">
                  PDF, PPT, ZIP, MP4, or images (max 50MB)
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Maximum file size: 50MB per file
            </p>
          </div>
        </CardContent>
      </Card>

      {/* File List */}
      {uploadFiles.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {uploadFiles.map((uploadFile, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border rounded-lg">
                  <div className="flex items-center gap-3 flex-1">
                    {getFileIcon(uploadFile.file)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{uploadFile.file.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{formatFileSize(uploadFile.file.size)}</span>
                        <Badge variant="outline" className="text-xs">
                          {getFieldDisplayName(uploadFile.fieldName)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {uploadFile.status === 'uploading' && (
                      <div className="w-24">
                        <Progress value={uploadFile.progress} className="h-2" />
                      </div>
                    )}
                    
                    {uploadFile.status === 'completed' && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                    
                    {uploadFile.status === 'error' && (
                      <AlertCircle className="h-5 w-5 text-red-600" />
                    )}
                    
                    {uploadFile.status === 'pending' && (
                      <Button 
                        onClick={uploadFilesToServer} 
                        disabled={isUploading || uploadFiles.every(f => f.status === 'completed')}
                        className="bg-primary hover:bg-primary/90"
                      >
                        <Upload className="h-4 w-4 mr-1" />
                        Upload
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {uploadFiles.some(f => f.status === 'error') && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Some files failed to upload. Please try again or contact support if the issue persists.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* File Type Guidelines */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">File Upload Guidelines</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <File className="h-4 w-4" />
                Pitch Deck
              </h4>
              <ul className="text-muted-foreground space-y-1 ml-6">
                <li>• PDF or PowerPoint format</li>
                <li>• Maximum 10MB</li>
                <li>• Include problem, solution, demo</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Video className="h-4 w-4" />
                Demo Video
              </h4>
              <ul className="text-muted-foreground space-y-1 ml-6">
                <li>• MP4, MOV, or WebM format</li>
                <li>• Maximum 50MB</li>
                <li>• 2-5 minutes recommended</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Archive className="h-4 w-4" />
                Project Files
              </h4>
              <ul className="text-muted-foreground space-y-1 ml-6">
                <li>• ZIP or RAR archive</li>
                <li>• Include source code</li>
                <li>• Add README with setup instructions</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Image className="h-4 w-4" />
                Screenshots
              </h4>
              <ul className="text-muted-foreground space-y-1 ml-6">
                <li>• PNG, JPG, or WebP format</li>
                <li>• High resolution preferred</li>
                <li>• Show key features</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}