import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { externalApiService } from '@/services/externalApiService'
import { createSuccessResponse, createErrorResponse } from '@/utils/auth'
import { withAdminAuth } from '@/middleware/auth'

// GET - Get detail buku
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    const buku = await externalApiService.getBukuById(id)
    
    if (!buku) {
      return NextResponse.json(
        createErrorResponse('Buku tidak ditemukan'),
        { status: 404 }
      )
    }

    return NextResponse.json(
      createSuccessResponse(buku, 'Data buku berhasil diambil'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching buku detail:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengambil data buku'),
      { status: 500 }
    )
  }
}

// PUT - Update buku (update stok di API eksternal)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    const { judul, penulis, kategori, stok } = await request.json()

    if (!judul || !penulis || !kategori || stok === undefined) {
      return NextResponse.json(
        createErrorResponse('Data buku tidak lengkap'),
        { status: 400 }
      )
    }

    // Update stok di API eksternal
    const updatedBuku = await externalApiService.updateStokBuku(id, stok)

    return NextResponse.json(
      createSuccessResponse(updatedBuku, 'Stok buku berhasil diupdate'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating buku:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengupdate buku'),
      { status: 500 }
    )
  }
}

// DELETE - Hapus buku
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    // Cek apakah buku ada
    const buku = await externalApiService.getBukuById(id)
    
    if (!buku) {
      return NextResponse.json(
        createErrorResponse('Buku tidak ditemukan'),
        { status: 404 }
      )
    }

    // Cek apakah buku sedang dipinjam
    const activePeminjaman = await db.peminjaman.findMany({
      where: {
        bukuJsonId: id,
        tanggalKembali: null
      }
    })

    if (activePeminjaman.length > 0) {
      return NextResponse.json(
        createErrorResponse('Tidak dapat menghapus buku yang sedang dipinjam'),
        { status: 400 }
      )
    }

    // Set stok ke 0 di API eksternal (menghapus buku)
    await externalApiService.updateStokBuku(id, 0)

    return NextResponse.json(
      createSuccessResponse(null, 'Buku berhasil dihapus'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting buku:', error)
    return NextResponse.json(
      createErrorResponse('Gagal menghapus buku'),
      { status: 500 }
    )
  }
}