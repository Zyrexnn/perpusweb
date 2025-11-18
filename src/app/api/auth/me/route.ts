import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { createSuccessResponse, createErrorResponse } from '@/utils/auth'
import { withAuth } from '@/middleware/auth'

async function handler(request: NextRequest) {
  try {
    // Get user info from request (added by middleware)
    const user = (request as any).user
    if (!user) {
      return NextResponse.json(
        createErrorResponse('User tidak terautentikasi'),
        { status: 401 }
      )
    }

    // Get full user data from database
    const fullUser = await db.user.findUnique({
      where: { id: user.userId },
      include: {
        anggota: {
          include: {
            peminjaman: {
              where: { tanggalKembali: null },
              select: {
                id: true,
                bukuJsonId: true,
                tanggalPinjam: true
              }
            }
          }
        }
      }
    })

    if (!fullUser) {
      return NextResponse.json(
        createErrorResponse('User tidak ditemukan'),
        { status: 404 }
      )
    }

    // Remove sensitive data
    const { passwordHash, ...userWithoutPassword } = fullUser

    return NextResponse.json(
      createSuccessResponse(userWithoutPassword, 'User data retrieved successfully'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      createErrorResponse('Terjadi kesalahan saat mengambil data user'),
      { status: 500 }
    )
  }
}

export const GET = withAuth(handler)