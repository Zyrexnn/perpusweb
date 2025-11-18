import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, createAnggotaSchema, createSuccessResponse, createErrorResponse } from '@/utils/auth'
import { withAdminAuth } from '@/middleware/auth'

// GET - Ambil semua anggota (hanya ADMIN)
async function handler(request: NextRequest) {
  try {
    const anggota = await db.anggota.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            role: true
          }
        },
        peminjaman: {
          select: {
            id: true,
            bukuJsonId: true,
            tanggalPinjam: true,
            tanggalKembali: true
          }
        }
      }
    })

    return NextResponse.json(
      createSuccessResponse(anggota, 'Data anggota berhasil diambil'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching anggota:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengambil data anggota'),
      { status: 500 }
    )
  }
}

// POST - Tambah anggota baru + user (hanya ADMIN)
async function postHandler(request: NextRequest) {
  try {
    const { nama, nis } = await request.json()

    // Validate input
    const validation = createAnggotaSchema.safeParse({ nama, nis })
    if (!validation.success) {
      return NextResponse.json(
        createErrorResponse('Input tidak valid: ' + validation.error.errors[0].message),
        { status: 400 }
      )
    }

    // Cek apakah NIS sudah ada
    const existingAnggota = await db.anggota.findUnique({
      where: { nis }
    })

    if (existingAnggota) {
      return NextResponse.json(
        createErrorResponse('NIS sudah terdaftar'),
        { status: 400 }
      )
    }

    // Cek apakah username (NIS) sudah ada di user
    const existingUser = await db.user.findUnique({
      where: { username: nis }
    })

    if (existingUser) {
      return NextResponse.json(
        createErrorResponse('Username sudah terdaftar'),
        { status: 400 }
      )
    }

    // Hash password default (NIS)
    const defaultPassword = nis
    const passwordHash = await hashPassword(defaultPassword)

    // Buat anggota baru
    const newAnggota = await db.anggota.create({
      data: {
        nama,
        nis,
        user: {
          create: {
            username: nis,
            passwordHash,
            role: 'STUDENT'
          }
        }
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            role: true
          }
        }
      }
    })

    return NextResponse.json(
      createSuccessResponse(newAnggota, 'Anggota berhasil ditambahkan'),
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating anggota:', error)
    return NextResponse.json(
      createErrorResponse('Gagal menambah anggota'),
      { status: 500 }
    )
  }
}

export const GET = withAdminAuth(handler)
export const POST = withAdminAuth(postHandler)