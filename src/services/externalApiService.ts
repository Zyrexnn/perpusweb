import { GraphQLClient } from 'graphql-request'
import { readFileSync } from 'fs'
import path from 'path'

interface Buku {
  id: number
  judul: string
  penulis: string
  kategori: string
  stok: number
  cover_image?: string
}

interface GraphQLResponse<T> {
  data?: T
  errors?: Array<{ message: string }>
}

class ExternalApiService {
  private client: GraphQLClient
  private cache: Map<string, { data: any; timestamp: number }> = new Map()
  private readonly CACHE_TTL = 5 * 60 * 1000 // 5 minutes

  constructor() {
    const apiUrl = process.env.EXTERNAL_API_URL || 'http://prisma-data.net/graphql'
    const apiKey = process.env.EXTERNAL_API_KEY

    if (!apiKey) {
      throw new Error('EXTERNAL_API_KEY tidak ditemukan di environment variables')
    }

    this.client = new GraphQLClient(apiUrl, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    })
  }

  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data
    }
    return null
  }

  private setCachedData<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() })
  }

  async getBukuById(id: number): Promise<Buku | null> {
    const cacheKey = `buku_${id}`
    const cached = this.getCachedData<Buku>(cacheKey)
    if (cached) return cached

    const query = `
      query GetBuku($id: Int!) {
        buku(where: { id: $id }) {
          id
          judul
          penulis
          kategori
          stok
          cover_image
        }
      }
    `

    try {
      const response = await this.client.request<GraphQLResponse<{ buku: Buku }>>(query, { id })
      
      if (response.errors && response.errors.length > 0) {
        throw new Error(`GraphQL Error: ${response.errors[0].message}`)
      }

      const buku = response.data?.buku || null
      if (buku) {
        this.setCachedData(cacheKey, buku)
      }
      
      return buku
    } catch (error) {
      console.error('Error fetching buku by ID:', error)
      throw new Error('Gagal mengambil data buku dari API eksternal')
    }
  }

  async getAllBuku(): Promise<Buku[]> {
    const cacheKey = 'all_buku'
    const cached = this.getCachedData<Buku[]>(cacheKey)
    if (cached) return cached

    const query = `
      query GetAllBuku {
        buku(where: { stok: { gt: 0 } }) {
          id
          judul
          penulis
          kategori
          stok
          cover_image
        }
      }
    `

    try {
      const response = await this.client.request<GraphQLResponse<{ buku: Buku[] }>>(query)
      
      if (response.errors && response.errors.length > 0) {
        throw new Error(`GraphQL Error: ${response.errors[0].message}`)
      }

      const bukuList = response.data?.buku || []
      this.setCachedData(cacheKey, bukuList)
      
      return bukuList
    } catch (error) {
      console.error('Error fetching all buku:', error)
      // Fallback ke data JSON lokal jika API gagal
      return this.getFallbackBukuData()
    }
  }

  async updateStokBuku(id: number, stokBaru: number): Promise<Buku> {
    const mutation = `
      mutation UpdateStok($id: Int!, $stok: Int!) {
        updateBuku(id: $id, data: { stok: $stok }) {
          id
          judul
          penulis
          kategori
          stok
          cover_image
        }
      }
    `

    try {
      const response = await this.client.request<GraphQLResponse<{ updateBuku: Buku }>>(mutation, { 
        id, 
        stok: stokBaru 
      })
      
      if (response.errors && response.errors.length > 0) {
        throw new Error(`GraphQL Error: ${response.errors[0].message}`)
      }

      if (!response.data?.updateBuku) {
        throw new Error('Gagal update stok buku')
      }

      // Update cache
      const cacheKey = `buku_${id}`
      this.setCachedData(cacheKey, response.data.updateBuku)
      
      // Invalidate all buku cache
      this.cache.delete('all_buku')

      return response.data.updateBuku
    } catch (error) {
      console.error('Error updating stok buku:', error)
      throw new Error('Gagal mengupdate stok buku di API eksternal')
    }
  }

  async kurangiStok(id: number, jumlah: number = 1): Promise<Buku> {
    const buku = await this.getBukuById(id)
    if (!buku) {
      throw new Error('Buku tidak ditemukan')
    }

    if (buku.stok < jumlah) {
      throw new Error('Stok tidak mencukupi')
    }

    return await this.updateStokBuku(id, buku.stok - jumlah)
  }

  async tambahStok(id: number, jumlah: number = 1): Promise<Buku> {
    const buku = await this.getBukuById(id)
    if (!buku) {
      throw new Error('Buku tidak ditemukan')
    }

    return await this.updateStokBuku(id, buku.stok + jumlah)
  }

  private getFallbackBukuData(): Buku[] {
    // Fallback ke data JSON lokal jika API gagal
    try {
      const filePath = path.join(process.cwd(), 'data', 'buku.json')
      const fileContents = readFileSync(filePath, 'utf8')
      return JSON.parse(fileContents)
    } catch (error) {
      console.error('Error reading fallback buku data:', error)
      return []
    }
  }

  // Health check untuk API
  async healthCheck(): Promise<boolean> {
    try {
      await this.getAllBuku()
      return true
    } catch (error) {
      console.error('API health check failed:', error)
      return false
    }
  }
}

export const externalApiService = new ExternalApiService()
export default externalApiService