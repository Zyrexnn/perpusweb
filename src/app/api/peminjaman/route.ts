import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { externalApiService } from '@/services/externalApiService'
import { createPeminjamanSchema, createSuccessResponse, createErrorResponse, isOverdue } from '@/utils/auth'
import { withAuth } from '@/middleware/auth'

// GET - Ambil semua peminjaman (ADMIN) atau peminjaman user (STUDENT)
async function handler(request: NextRequest) {
  try {
    const user = (request as any).user
    
    if (!user) {
      return NextResponse.json(
        createErrorResponse('User tidak terautentikasi'),
        { status: 401 }
      )
    }

    let peminjaman

    if (user.role === 'ADMIN') {
      // Admin bisa lihat semua peminjaman
      peminjaman = await db.peminjaman.findMany({
        include: {
          anggota: {
            select: {
              id: true,
              nama: true,
              nis: true
            }
          }
        },
        orderBy: {
          tanggalPinjam: 'desc'
        }
      })
    } else {
      // Student hanya bisa lihat peminjaman sendiri
      peminjaman = await db.peminjaman.findMany({
        where: {
          anggotaId: user.anggotaId
        },
        include: {
          anggota: {
            select: {
              id: true,
              nama: true,
              nis: true
            }
          }
        },
        orderBy: {
          tanggalPinjam: 'desc'
        }
      })
    }

    // Get book details from external API for each peminjaman
    const peminjamanWithBuku = await Promise.all(
      peminjaman.map(async (p) => {
        try {
          const buku = await externalApiService.getBukuById(p.bukuJsonId)
          return {
            ...p,
            buku,
            isOverdue: !p.tanggalKembali && isOverdue(p.tanggalPinjam)
          }
        } catch (error) {
          console.error(`Error fetching buku ${p.bukuJsonId}:`, error)
          return {
            ...p,
            buku: null,
            isOverdue: !p.tanggalKembali && isOverdue(p.tanggalPinjam)
          }
        }
      })
    )

    return NextResponse.json(
      createSuccessResponse(peminjamanWithBuku, 'Data peminjaman berhasil diambil'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching peminjaman:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengambil data peminjaman'),
      { status: 500 }
    )
  }
}

// POST - Tambah peminjaman baru (STUDENT only)
async function postHandler(request: NextRequest) {
  try {
    const user = (request as any).user
    
    if (!user) {
      return NextResponse.json(
        createErrorResponse('User tidak terautentikasi'),
        { status: 401 }
      )
    }

    if (user.role !== 'STUDENT') {
      return NextResponse.json(
        createErrorResponse('Hanya student yang bisa meminjam buku'),
        { status: 403 }
      )
    }

    const { anggotaId, bukuJsonId } = await request.json()

    // Validate input
    const validation = createPeminjamanSchema.safeParse({ anggotaId, bukuJsonId })
    if (!validation.success) {
      return NextResponse.json(
        createErrorResponse('Input tidak valid: ' + validation.error.errors[0].message),
        { status: 400 }
      )
    }

    // Pastikan anggotaId sama dengan user.anggotaId
    if (anggotaId !== user.anggotaId) {
      return NextResponse.json(
        createErrorResponse('Tidak bisa meminjam untuk anggota lain'),
        { status: 403 }
      )
    }

    // Cek apakah anggota ada
    const anggota = await db.anggota.findUnique({
      where: { id: anggotaId },
      include: {
        peminjaman: {
          where: { tanggalKembali: null }
        }
      }
    })

    if (!anggota) {
      return NextResponse.json(
        createErrorResponse('Anggota tidak ditemukan'),
        { status: 404 }
      )
    }

    // Validasi: Maksimal 3 buku dipinjam
    if (anggota.peminjaman.length >= 3) {
      return NextResponse.json(
        createErrorResponse('Maksimal 3 buku yang bisa dipinjam'),
        { status: 400 }
      )
    }

    // Validasi: Tidak boleh pinjam jika ada buku yang belum dikembalikan > 14 hari
    const overduePeminjaman = anggota.peminjaman.find(p => isOverdue(p.tanggalPinjam))
    if (overduePeminjaman) {
      return NextResponse.json(
        createErrorResponse('Ada buku yang terlambat dikembalikan. Kembalikan terlebih dahulu.'),
        { status: 400 }
      )
    }

    // Cek buku di API eksternal
    const buku = await externalApiService.getBukuById(bukuJsonId)
    if (!buku) {
      return NextResponse.json(
        createErrorResponse('Buku tidak ditemukan di API eksternal'),
        { status: 404 }
      )
    }

    // Validasi stok
    if (buku.stok <= 0) {
      return NextResponse.json(
        createErrorResponse('Stok buku habis'),
        { status: 400 }
      )
    }

    // Cek apakah anggota sedang meminjam buku yang sama
    const existingPeminjaman = await db.peminjaman.findFirst({
      where: {
        anggotaId,
        bukuJsonId,
        tanggalKembali: null
      }
    })

    if (existingPeminjaman) {
      return NextResponse.json(
        createErrorResponse('Sedang meminjam buku yang sama'),
        { status: 400 }
      )
    }

    // Kurangi stok di API eksternal
    try {
      await externalApiService.kurangiStok(bukuJsonId, 1)
    } catch (error) {
      console.error('Error reducing stock:', error)
      return NextResponse.json(
        createErrorResponse('Gagal mengurangi stok buku'),
        { status: 500 }
      )
    }

    // Buat transaksi peminjaman baru
    const newPeminjaman = await db.peminjaman.create({
      data: {
        anggotaId,
        bukuJsonId,
        tanggalPinjam: new Date(),
      },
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

    const response = {
      ...newPeminjaman,
      buku
    }

    return NextResponse.json(
      createSuccessResponse(response, 'Peminjaman berhasil dicatat'),
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating peminjaman:', error)
    return NextResponse.json(
      createErrorResponse('Gagal membuat peminjaman'),
      { status: 500 }
    )
  }
}

export const GET = withAuth(handler)
export const POST = withAuth(postHandler)