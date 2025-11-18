import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export interface JWTPayload {
  userId: number
  username: string
  role: string
  anggotaId?: number
}

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return await bcrypt.hash(password, saltRounds)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

// JWT functions
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token: string): JWTPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    throw new Error('Token tidak valid atau kadaluarsa')
  }
}

// Extract token from Authorization header
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null
  
  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null
  }
  
  return parts[1]
}

// Validation schemas
export const loginSchema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi')
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password saat ini wajib diisi'),
  newPassword: z.string().min(6, 'Password baru minimal 6 karakter'),
  confirmPassword: z.string().min(1, 'Konfirmasi password wajib diisi')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Password baru dan konfirmasi tidak cocok',
  path: ['confirmPassword']
})

export const createAnggotaSchema = z.object({
  nama: z.string().min(1, 'Nama wajib diisi').max(100, 'Nama maksimal 100 karakter'),
  nis: z.string().min(1, 'NIS wajib diisi').max(20, 'NIS maksimal 20 karakter')
})

export const updateAnggotaSchema = z.object({
  nama: z.string().min(1, 'Nama wajib diisi').max(100, 'Nama maksimal 100 karakter'),
  nis: z.string().min(1, 'NIS wajib diisi').max(20, 'NIS maksimal 20 karakter')
})

export const createPeminjamanSchema = z.object({
  anggotaId: z.number().positive('ID anggota harus positif'),
  bukuJsonId: z.number().positive('ID buku harus positif')
})

export const updatePeminjamanSchema = z.object({
  tanggalKembali: z.string().optional()
})

// Role-based access control
export const ROLES = {
  ADMIN: 'ADMIN',
  STUDENT: 'STUDENT'
} as const

export type Role = typeof ROLES[keyof typeof ROLES]

export function hasRole(userRole: Role, requiredRole: Role): boolean {
  if (requiredRole === ROLES.STUDENT) {
    return true // Both ADMIN and STUDENT can access STUDENT routes
  }
  return userRole === ROLES.ADMIN
}

export function canAccessResource(userRole: Role, resourceOwnerAnggotaId?: number, userAnggotaId?: number): boolean {
  // Admin can access all resources
  if (userRole === ROLES.ADMIN) {
    return true
  }
  
  // Student can only access their own resources
  if (userRole === ROLES.STUDENT && resourceOwnerAnggotaId && userAnggotaId) {
    return resourceOwnerAnggotaId === userAnggotaId
  }
  
  return false
}

// Error response helper
export function createErrorResponse(message: string, status: number = 400) {
  return {
    success: false,
    message,
    status
  }
}

export function createSuccessResponse<T>(data: T, message: string = 'Success') {
  return {
    success: true,
    message,
    data
  }
}

// Date utilities
export function formatTanggal(date: Date): string {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export function addDaysToDate(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function isOverdue(tanggalPinjam: Date, maxDays: number = 14): boolean {
  const dueDate = addDaysToDate(tanggalPinjam, maxDays)
  return new Date() > dueDate
}

export function getOverdueDays(tanggalPinjam: Date, maxDays: number = 14): number {
  const dueDate = addDaysToDate(tanggalPinjam, maxDays)
  const now = new Date()
  const diffTime = now.getTime() - dueDate.getTime()
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
}