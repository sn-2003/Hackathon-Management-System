"use client"

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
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

interface FileUploadProps {
  submissionId: number
  onUploadComplete?: (files: any) => void
  existingFiles?: {
    pitchDeckUrl?: string
    demoVideoUrl?: string
    projectFilesUrl?: string
  }
}

interface UploadFile {
  file: File
  fieldName: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'error'
  url?: string
  error?: string
}

export function FileUpload({ submissionId, onUploadComplete, existingFiles }: FileUploadProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([])
  const [isUploading, setIsUploading] = useState(false)

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image className="h-4 w-4" />
    if (file.type.startsWith('video/')) return <Video className="h-4 w-4" />
    if (file.type.includes('zip') || file.type.includes('rar') || file.type.includes('tar')) {
      return <Archive className="h-4 w-4" />
    }
    return <File className="h-4 w-4" />
  }

  const getFieldName = (file: File): string => {
    if (file.type.includes('pdf') || file.type.includes('powerpoint') || file.type.includes('presentation')) {
      return 'pitch_deck'
    }
    if (file.type.startsWith('video/')) {
      return 'demo_video'
    }
    if (file.type.includes('zip') || file.type.includes('rar') || file.type.includes('tar')) {
      return 'project_files'
    }
    if (file.type.startsWith('image/')) {
      return 'screenshots'
    }
    return 'other'
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadFile[] = acceptedFiles.map(file => ({
      file,
      fieldName: getFieldName(file),
      progress: 0,
      status: 'pending'
    }))
    
    setUploadFiles(prev => [...prev, ...newFiles])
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

  const uploadFiles = async () => {
    if (uploadFiles.length === 0) return

    setIsUploading(true)
    
    try {
      const formData = new FormData()
      
      uploadFiles.forEach((uploadFile, index) => {
        formData.append(uploadFile.fieldName, uploadFile.file)
        
        // Update status to uploading
        setUploadFiles(prev => prev.map((f, i) => 
          i === index ? { ...f, status: 'uploading' as const } : f
        ))
      })

      const token = localStorage.getItem('token')
      const response = await fetch(`/api/submissions/${submissionId}/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const result = await response.json()
      
      if (result.success) {
        // Update all files to completed status
        setUploadFiles(prev => prev.map(f => ({ 
          ...f, 
          status: 'completed' as const,
          progress: 100
        })))
        
        toast.success('Files uploaded successfully!')
        onUploadComplete?.(result.files)
        
        // Clear files after successful upload
        setTimeout(() => setUploadFiles([]), 2000)
      } else {
        throw new Error(result.error || 'Upload failed')
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload files')
      
      // Update files to error status
      setUploadFiles(prev => prev.map(f => ({ 
        ...f, 
        status: 'error' as const,
        error: error instanceof Error ? error.message : 'Upload failed'
      })))
    } finally {
      setIsUploading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFieldDisplayName = (fieldName: string) => {
    switch (fieldName) {
      case 'pitch_deck': return 'Pitch Deck'
      case 'demo_video': return 'Demo Video'
      case 'project_files': return 'Project Files'
      case 'screenshots': return 'Screenshots'
      default: return 'Other Files'
    }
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

      {/* File Upload Area */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
              isDragActive 
                ? "border-primary bg-primary/5" 
                : "border-muted-foreground/25 hover:border-primary/50"
            )}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">
              {isDragActive ? "Drop files here" : "Upload Project Files"}
            </h3>
            <p className="text-muted-foreground mb-4">
              Drag and drop files here, or click to browse
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline">PDF</Badge>
              <Badge variant="outline">PPT/PPTX</Badge>
              <Badge variant="outline">ZIP/RAR</Badge>
              <Badge variant="outline">MP4/MOV</Badge>
              <Badge variant="outline">Images</Badge>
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
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Files to Upload</h3>
              <Button 
                onClick={uploadFiles} 
                disabled={isUploading || uploadFiles.every(f => f.status === 'completed')}
                className="bg-primary hover:bg-primary/90"
              >
                {isUploading ? 'Uploading...' : 'Upload All Files'}
              </Button>
            </div>
            
            <div className="space-y-3">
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
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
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