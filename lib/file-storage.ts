import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import sharp from 'sharp'
import { NextRequest } from 'next/server'

const UPLOAD_DIR = 'public/uploads'
const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
]
const ALLOWED_ARCHIVE_TYPES = [
  'application/zip',
  'application/x-zip-compressed',
  'application/x-rar-compressed',
  'application/x-tar',
  'application/gzip'
]
const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/x-msvideo',
  'video/webm'
]

export const ensureUploadDir = async (subDir?: string) => {
  const dir = subDir ? path.join(UPLOAD_DIR, subDir) : UPLOAD_DIR
  try {
    await fs.access(dir)
  } catch {
    await fs.mkdir(dir, { recursive: true })
  }
  return dir
}

export const generateFileName = (originalName: string, prefix?: string) => {
  const timestamp = Date.now()
  const random = Math.round(Math.random() * 1E9)
  const ext = path.extname(originalName)
  const baseName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_')
  return `${prefix ? prefix + '_' : ''}${timestamp}_${random}_${baseName}${ext}`
}

export const validateFileType = (mimetype: string, allowedTypes: string[]) => {
  return allowedTypes.includes(mimetype)
}

export const validateFileSize = (size: number, maxSize: number = MAX_FILE_SIZE) => {
  return size <= maxSize
}

// File upload configurations
export const createMulterConfig = (destination: string, fileFilter?: (file: any) => boolean) => {
  return multer({
    storage: multer.diskStorage({
      destination: async (req, file, cb) => {
        const dir = await ensureUploadDir(destination)
        cb(null, dir)
      },
      filename: (req, file, cb) => {
        const fileName = generateFileName(file.originalname, destination)
        cb(null, fileName)
      }
    }),
    fileFilter: (req, file, cb) => {
      if (fileFilter && !fileFilter(file)) {
        const error = new Error('Invalid file type')
        cb(error as any, false)
        return
      }
      
      const allAllowedTypes = [
        ...ALLOWED_IMAGE_TYPES,
        ...ALLOWED_DOCUMENT_TYPES,
        ...ALLOWED_ARCHIVE_TYPES,
        ...ALLOWED_VIDEO_TYPES
      ]
      
      if (validateFileType(file.mimetype, allAllowedTypes)) {
        cb(null, true)
      } else {
        const error = new Error('File type not allowed')
        cb(error as any, false)
      }
    },
    limits: {
      fileSize: MAX_FILE_SIZE,
      files: 10 // Maximum 10 files per upload
    }
  })
}

// Specific upload configurations
export const submissionUpload = createMulterConfig('submissions')
export const profileUpload = createMulterConfig('profiles', (file) => 
  validateFileType(file.mimetype, ALLOWED_IMAGE_TYPES)
)
export const hackathonUpload = createMulterConfig('hackathons')

// Image processing
export const processImage = async (inputPath: string, outputPath: string, options: {
  width?: number
  height?: number
  quality?: number
  format?: 'jpeg' | 'png' | 'webp'
} = {}) => {
  try {
    let processor = sharp(inputPath)
    
    if (options.width || options.height) {
      processor = processor.resize(options.width, options.height, {
        fit: 'cover',
        position: 'center'
      })
    }
    
    if (options.format) {
      processor = processor.toFormat(options.format, {
        quality: options.quality || 80
      })
    }
    
    await processor.toFile(outputPath)
    return { success: true, path: outputPath }
  } catch (error) {
    console.error('Error processing image:', error)
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
    return { success: false, error: errorMessage }
  }
}

// File management utilities
export const deleteFile = async (filePath: string) => {
  try {
    const fullPath = path.join(process.cwd(), filePath)
    await fs.unlink(fullPath)
    return { success: true }
  } catch (error) {
    console.error('Error deleting file:', error)
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred'
    return { success: false, error: errorMessage }
  }
}

export const getFileUrl = (filename: string, subDir?: string) => {
  return `/uploads/${subDir ? subDir + '/' : ''}${filename}`
}

export const getFileInfo = async (filePath: string) => {
  try {
    const fullPath = path.join(process.cwd(), filePath)
    const stats = await fs.stat(fullPath)
    return {
      exists: true,
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime
    }
  } catch (error) {
    return { exists: false }
  }
}

// File validation for submissions
export const validateSubmissionFiles = (files: any) => {
  const errors: string[] = []
  const validFiles: any[] = []
  
  if (!files || Object.keys(files).length === 0) {
    return { valid: true, files: [], errors: [] }
  }
  
  Object.entries(files).forEach(([fieldName, fileArray]) => {
    const filesArray = Array.isArray(fileArray) ? fileArray : [fileArray]
    
    filesArray.forEach((file: any) => {
      // Validate file size
      if (!validateFileSize(file.size)) {
        errors.push(`File ${file.originalname} exceeds maximum size of ${MAX_FILE_SIZE / (1024 * 1024)}MB`)
        return
      }
      
      // Validate file type based on field
      let allowedTypes: string[] = []
      switch (fieldName) {
        case 'pitch_deck':
          allowedTypes = ALLOWED_DOCUMENT_TYPES
          break
        case 'demo_video':
          allowedTypes = ALLOWED_VIDEO_TYPES
          break
        case 'project_files':
          allowedTypes = ALLOWED_ARCHIVE_TYPES
          break
        case 'screenshots':
          allowedTypes = ALLOWED_IMAGE_TYPES
          break
        default:
          allowedTypes = [
            ...ALLOWED_IMAGE_TYPES,
            ...ALLOWED_DOCUMENT_TYPES,
            ...ALLOWED_ARCHIVE_TYPES,
            ...ALLOWED_VIDEO_TYPES
          ]
      }
      
      if (!validateFileType(file.mimetype, allowedTypes)) {
        errors.push(`File ${file.originalname} has invalid type for ${fieldName}`)
        return
      }
      
      validFiles.push({ ...file, fieldName })
    })
  })
  
  return {
    valid: errors.length === 0,
    files: validFiles,
    errors
  }
}

// Create upload directories on startup
export const initializeStorage = async () => {
  await ensureUploadDir('submissions')
  await ensureUploadDir('profiles')
  await ensureUploadDir('hackathons')
  await ensureUploadDir('temp')
  console.log('Storage directories initialized')
}