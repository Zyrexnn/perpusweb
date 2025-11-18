import { NextResponse } from 'next/server'
import { externalApiService } from '@/services/externalApiService'
import { createSuccessResponse, createErrorResponse } from '@/utils/auth'

export async function GET() {
  try {
    // Fetch books from external API
    const bukuData = await externalApiService.getAllBuku()
    
    return NextResponse.json(
      createSuccessResponse(bukuData, 'Data buku berhasil diambil'),
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching buku data:', error)
    return NextResponse.json(
      createErrorResponse('Gagal mengambil data buku dari API eksternal'),
      { status: 500 }
    )
  }
}