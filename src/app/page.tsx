"use client"

import { useState, useEffect } from "react"
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StatistikCard, BukuKategoriChart, StokBukuChart } from "@/components/dashboard/statistik"
import { ManajemenBuku } from "@/components/buku/manajemen-buku"
import { ManajemenAnggota } from "@/components/anggota/manajemen-anggota"
import { SistemPeminjaman } from "@/components/peminjaman/sistem-peminjaman"
import { Book, Users, BookOpen, TrendingUp, Library, UserPlus, CreditCard, LogOut, User, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/AuthContext"
import Link from "next/link"

interface Buku {
  id: number
  judul: string
  penulis: string
  kategori: string
  stok: number
  cover_image: string
}

interface Anggota {
  id: number
  nama: string
  nis: string
  createdAt: string
  user?: {
    id: number
    username: string
    role: string
  }
}

interface Peminjaman {
  id: number
  anggotaId: number
  bukuJsonId: number
  tanggalPinjam: string
  tanggalKembali?: string
  anggota: {
    id: number
    nama: string
    nis: string
  }
  buku?: Buku
  isOverdue?: boolean
}

export default function Home() {
  const [bukuData, setBukuData] = useState<Buku[]>([])
  const [anggotaData, setAnggotaData] = useState<Anggota[]>([])
  const [peminjamanData, setPeminjamanData] = useState<Peminjaman[]>([])
  const [loading, setLoading] = useState(true)
  const { user, token, logout, isLoading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      loadData()
    }
  }, [user, authLoading])

  const loadData = async () => {
    try {
      const [bukuRes, anggotaRes, peminjamanRes] = await Promise.all([
        fetch('/api/buku', { headers: { 'Authorization': `Bearer ${token}` }}),
        user?.role === 'ADMIN' ? fetch('/api/anggota', { headers: { 'Authorization': `Bearer ${token}` }}) : Promise.resolve({ ok: false }),
        fetch('/api/peminjaman', { headers: { 'Authorization': `Bearer ${token}` }})
      ])

      if (bukuRes.ok) {
        const buku = await bukuRes.json()
        setBukuData(buku.data || [])
      }

      if (user?.role === 'ADMIN' && anggotaRes.ok) {
        const anggota = await anggotaRes.json()
        setAnggotaData(anggota.data || [])
      }

      if (peminjamanRes.ok) {
        const peminjaman = await peminjamanRes.json()
        setPeminjamanData(peminjaman.data || [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  // Filter data based on user role
  const visiblePeminjaman = user?.role === 'ADMIN' 
    ? peminjamanData 
    : peminjamanData.filter(p => p.anggotaId === user?.anggota?.id)

  // Hitung statistik
  const totalBuku = bukuData.reduce((sum, buku) => sum + buku.stok, 0)
  const totalAnggota = anggotaData.length
  const totalPeminjamanAktif = visiblePeminjaman.filter(p => !p.tanggalKembali).length
  const totalPeminjamanSelesai = visiblePeminjaman.filter(p => p.tanggalKembali).length

  // Kategori statistik
  const kategoriStats: { [key: string]: number } = {}
  bukuData.forEach(buku => {
    kategoriStats[buku.kategori] = (kategoriStats[buku.kategori] || 0) + 1
  })

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data perpustakaan...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Library className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Perpustakaan Sekolah</h1>
                <p className="text-sm text-gray-600">Sistem Manajemen Perpustakaan Digital</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="px-3 py-1">
                {new Date().toLocaleDateString('id-ID')}
              </Badge>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {user.username}
                    {user.role === 'ADMIN' && (
                      <Badge variant="secondary" className="ml-2">Admin</Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/change-password" className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Ubah Password
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 text-red-600">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistik Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatistikCard
            title="Total Buku"
            value={totalBuku}
            description={`dari ${bukuData.length} judul berbeda`}
            icon={<Book className="h-4 w-4 text-blue-600" />}
            trend={12}
          />
          <StatistikCard
            title="Total Anggota"
            value={totalAnggota}
            description="siswa terdaftar"
            icon={<Users className="h-4 w-4 text-green-600" />}
            trend={8}
          />
          <StatistikCard
            title="Peminjaman Aktif"
            value={totalPeminjamanAktif}
            description="buku sedang dipinjam"
            icon={<BookOpen className="h-4 w-4 text-orange-600" />}
            trend={-5}
          />
          <StatistikCard
            title="Peminjaman Selesai"
            value={totalPeminjamanSelesai}
            description="total transaksi selesai"
            icon={<TrendingUp className="h-4 w-4 text-purple-600" />}
            trend={15}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="buku">Daftar Buku</TabsTrigger>
            {user.role === 'ADMIN' && (
              <TabsTrigger value="anggota">Anggota</TabsTrigger>
            )}
            <TabsTrigger value="peminjaman">Peminjaman</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BukuKategoriChart data={kategoriStats} />
              <StokBukuChart bukuData={bukuData} />
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Aksi Cepat</CardTitle>
                <CardDescription>Pintasan akses ke fitur utama</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {user.role === 'ADMIN' && (
                    <Button className="h-16 flex flex-col items-center justify-center" variant="outline">
                      <UserPlus className="h-6 w-6 mb-2" />
                      <span>Tambah Anggota</span>
                    </Button>
                  )}
                  <Button className="h-16 flex flex-col items-center justify-center" variant="outline">
                    <CreditCard className="h-6 w-6 mb-2" />
                    <span>Pinjam Buku</span>
                  </Button>
                  {user.role === 'ADMIN' && (
                    <Button className="h-16 flex flex-col items-center justify-center" variant="outline">
                      <BookOpen className="h-6 w-6 mb-2" />
                      <span>Kembalikan Buku</span>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="buku">
            <TabelBuku bukuData={bukuData} />
          </TabsContent>

          <TabsContent value="manajemen-buku">
            <ManajemenBuku />
          </TabsContent>

          <TabsContent value="anggota">
            <ManajemenAnggota />
          </TabsContent>

          <TabsContent value="peminjaman">
            <SistemPeminjaman />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}