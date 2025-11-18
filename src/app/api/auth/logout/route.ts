import { NextRequest, NextResponse } from 'next/server'
import { createSuccessResponse } from '@/utils/auth'
import { withAuth } from '@/middleware/auth'

async function handler(request: NextRequest) {
  try {
    // Clear the auth cookie
    const response = NextResponse.json(
      createSuccessResponse(null, 'Logout berhasil'),
      { status: 200 }
    )
    
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/'
    })

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan saat logout' },
      { status: 500 }
    )
  }
}

export const POST = withAuth(handler)