import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { comparePassword, generateToken, loginSchema, createSuccessResponse, createErrorResponse } from '@/utils/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate input
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        createErrorResponse('Input tidak valid: ' + validation.error.errors[0].message),
        { status: 400 }
      )
    }

    const { username, password } = validation.data

    // Find user in database
    const user = await db.user.findUnique({
      where: { username },
      include: {
        anggota: {
          select: {
            id: true,
            nama: true,
            nis: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        createErrorResponse('Username atau password salah'),
        { status: 401 }
      )
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash)
    if (!isPasswordValid) {
      return NextResponse.json(
        createErrorResponse('Username atau password salah'),
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      anggotaId: user.anggotaId
    })

    // Return success response with token and user info
    const response = {
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
          anggota: user.anggota
        }
      }
    }

    // Set HTTP-only cookie for additional security
    const res = NextResponse.json(response, { status: 200 })
    res.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    })

    return res
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      createErrorResponse('Terjadi kesalahan saat login'),
      { status: 500 }
    )
  }
}