import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { externalApiService } from '@/services/externalApiService'
import { createSuccessResponse, createErrorResponse } from '@/utils/auth'
import { withAdminAuth } from '@/middleware/auth'

// PUT - Kembalikan buku (ADMIN only)
async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    // Cek apakah peminjaman ada
    const existingPeminjaman = await db.peminjaman.findUnique({
      where: { id },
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

    if (!existingPeminjaman) {
      return NextResponse.json(
        createErrorResponse('Data peminjaman tidak ditemukan'),
        { status: 404 }
      )
    }

    // Cek apakah buku sudah dikembalikan
    if (existingPeminjaman.tanggalKembali) {
      return NextResponse.json(
        createErrorResponse('Buku sudah dikembalikan'),
        { status: 400 }
      )
    }

    // Tambah stok di API eksternal
    try {
      await externalApiService.tambahStok(existingPeminjaman.bukuJsonId, 1)
    } catch (error) {
      console.error('Error adding stock:', error)
      return NextResponse.json(
        createErrorResponse('Gagal menambah stok buku di API eksternal'),
        { status: 500 }
      )
    }

    // Update tanggal pengembalian
    const updatedPeminjaman = await db.peminjaman.update({
      where: { id },
      data: {
        tanggalKembali: new Date()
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

    return NextResponse.json(
      createSuccessResponse(updatedPeminjaman, 'Buku berhasil dikembalikan'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error returning book:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengembalikan buku'),
      { status: 500 }
    )
  }
}

export const PUT = withAdminAuth(handler)