import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT - Update anggota
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    const { nama, nis } = await request.json()

    if (!nama || !nis) {
      return NextResponse.json(
        { error: 'Nama dan NIS wajib diisi' },
        { status: 400 }
      )
    }

    // Cek apakah anggota ada
    const existingAnggota = await db.anggota.findUnique({
      where: { id }
    })

    if (!existingAnggota) {
      return NextResponse.json(
        { error: 'Anggota tidak ditemukan' },
        { status: 404 }
      )
    }

    // Cek apakah NIS sudah digunakan oleh anggota lain
    const nisConflict = await db.anggota.findFirst({
      where: {
        nis,
        id: { not: id }
      }
    })

    if (nisConflict) {
      return NextResponse.json(
        { error: 'NIS sudah digunakan oleh anggota lain' },
        { status: 400 }
      )
    }

    const updatedAnggota = await db.anggota.update({
      where: { id },
      data: { nama, nis }
    })

    return NextResponse.json(updatedAnggota)
  } catch (error) {
    console.error('Error updating anggota:', error)
    return NextResponse.json(
      { error: 'Gagal mengupdate anggota' },
      { status: 500 }
    )
  }
}

// DELETE - Hapus anggota
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    // Cek apakah anggota ada
    const existingAnggota = await db.anggota.findUnique({
      where: { id },
      include: {
        peminjaman: true
      }
    })

    if (!existingAnggota) {
      return NextResponse.json(
        { error: 'Anggota tidak ditemukan' },
        { status: 404 }
      )
    }

    // Cek apakah anggota memiliki peminjaman aktif
    const activePeminjaman = existingAnggota.peminjaman.filter(p => !p.tanggalKembali)
    if (activePeminjaman.length > 0) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus anggota yang masih memiliki peminjaman aktif' },
        { status: 400 }
      )
    }

    // Hapus semua peminjaman terkait terlebih dahulu
    await db.peminjaman.deleteMany({
      where: { anggotaId: id }
    })

    // Hapus anggota
    await db.anggota.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Anggota berhasil dihapus' })
  } catch (error) {
    console.error('Error deleting anggota:', error)
    return NextResponse.json(
      { error: 'Gagal menghapus anggota' },
      { status: 500 }
    )
  }
}