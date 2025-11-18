import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, extractTokenFromHeader, hasRole, ROLES } from '@/utils/auth'

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    userId: number
    username: string
    role: string
    anggotaId?: number
  }
}

export function withAuth(handler: (req: NextRequest, context: any) => Promise<NextResponse>, requiredRole?: string) {
  return async (req: NextRequest, context: any) => {
    try {
      // Extract token from Authorization header
      const authHeader = req.headers.get('authorization')
      const token = extractTokenFromHeader(authHeader)

      if (!token) {
        return NextResponse.json(
          { success: false, message: 'Token tidak ditemukan' },
          { status: 401 }
        )
      }

      // Verify token
      const decoded = verifyToken(token)

      // Check role if required
      if (requiredRole && !hasRole(decoded.role as any, requiredRole as any)) {
        return NextResponse.json(
          { success: false, message: 'Akses ditolak: Role tidak mencukupi' },
          { status: 403 }
        )
      }

      // Add user info to request
      ;(req as any).user = decoded

      return handler(req, context)
    } catch (error) {
      console.error('Authentication error:', error)
      return NextResponse.json(
        { success: false, message: 'Token tidak valid atau kadaluarsa' },
        { status: 401 }
      )
    }
  }
}

export function withAdminAuth(handler: (req: NextRequest, context: any) => Promise<NextResponse>) {
  return withAuth(handler, ROLES.ADMIN)
}

export function withStudentAuth(handler: (req: NextRequest, context: any) => Promise<NextResponse>) {
  return withAuth(handler, ROLES.STUDENT)
}

// For API routes that need user context but optional authentication
export function withOptionalAuth(handler: (req: NextRequest, context: any) => Promise<NextResponse>) {
  return async (req: NextRequest, context: any) => {
    try {
      const authHeader = req.headers.get('authorization')
      const token = extractTokenFromHeader(authHeader)

      if (token) {
        const decoded = verifyToken(token)
        ;(req as any).user = decoded
      }

      return handler(req, context)
    } catch (error) {
      // Continue without authentication if token is invalid
      return handler(req, context)
    }
  }
}