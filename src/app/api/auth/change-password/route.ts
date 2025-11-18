import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { comparePassword, hashPassword, changePasswordSchema, createSuccessResponse, createErrorResponse } from '@/utils/auth'
import { withAuth } from '@/middleware/auth'

async function handler(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validation = changePasswordSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        createErrorResponse('Input tidak valid: ' + validation.error.errors[0].message),
        { status: 400 }
      )
    }

    const { currentPassword, newPassword } = validation.data

    // Get user info from request (added by middleware)
    const user = (request as any).user
    if (!user) {
      return NextResponse.json(
        createErrorResponse('User tidak terautentikasi'),
        { status: 401 }
      )
    }

    // Find user in database
    const existingUser = await db.user.findUnique({
      where: { id: user.userId }
    })

    if (!existingUser) {
      return NextResponse.json(
        createErrorResponse('User tidak ditemukan'),
        { status: 404 }
      )
    }

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(currentPassword, existingUser.passwordHash)
    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        createErrorResponse('Password saat ini salah'),
        { status: 400 }
      )
    }

    // Hash new password
    const newPasswordHash = await hashPassword(newPassword)

    // Update password
    await db.user.update({
      where: { id: user.userId },
      data: { passwordHash: newPasswordHash }
    })

    return NextResponse.json(
      createSuccessResponse(null, 'Password berhasil diubah'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Change password error:', error)
    return NextResponse.json(
      createErrorResponse('Terjadi kesalahan saat mengubah password'),
      { status: 500 }
    )
  }
}

export const POST = withAuth(handler)