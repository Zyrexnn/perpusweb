"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Plus, BookOpen, RotateCcw, Calendar, User } from "lucide-react"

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
}

interface Peminjaman {
  id: number
  anggotaId: number
  bukuJsonId: number
  tanggalPinjam: string
  tanggalKembali?: string
}

interface FormPeminjaman {
  anggotaId: number
  bukuJsonId: number
}

export function SistemPeminjaman() {
  const [bukuData, setBukuData] = useState<Buku[]>([])
  const [anggotaData, setAnggotaData] = useState<Anggota[]>([])
  const [peminjamanData, setPeminjamanData] = useState<Peminjaman[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isPinjamDialogOpen, setIsPinjamDialogOpen] = useState(false)
  const [isKembaliDialogOpen, setIsKembaliDialogOpen] = useState(false)
  const [formData, setFormData] = useState<FormPeminjaman>({ anggotaId: 0, bukuJsonId: 0 })
  const [selectedPeminjaman, setSelectedPeminjaman] = useState<Peminjaman | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [bukuRes, anggotaRes, peminjamanRes] = await Promise.all([
        fetch('/api/buku'),
        fetch('/api/anggota'),
        fetch('/api/peminjaman')
      ])

      const [buku, anggota, peminjaman] = await Promise.all([
        bukuRes.json(),
        anggotaRes.json(),
        peminjamanRes.json()
      ])

      setBukuData(buku)
      setAnggotaData(anggota)
      setPeminjamanData(peminjaman)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePinjam = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/peminjaman', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await loadData()
        setIsPinjamDialogOpen(false)
        setFormData({ anggotaId: 0, bukuJsonId: 0 })
      }
    } catch (error) {
      console.error('Error creating peminjaman:', error)
    }
  }

  const handleKembali = async () => {
    if (!selectedPeminjaman) return

    try {
      const response = await fetch(`/api/peminjaman/${selectedPeminjaman.id}/kembali`, {
        method: 'PUT'
      })

      if (response.ok) {
        await loadData()
        setIsKembaliDialogOpen(false)
        setSelectedPeminjaman(null)
      }
    } catch (error) {
      console.error('Error returning book:', error)
    }
  }

  const getAnggotaById = (id: number) => {
    return anggotaData.find(a => a.id === id)
  }

  const getBukuById = (id: number) => {
    return bukuData.find(b => b.id === id)
  }

  const filteredPeminjaman = peminjamanData.filter(peminjaman => {
    const anggota = getAnggotaById(peminjaman.anggotaId)
    const buku = getBukuById(peminjaman.bukuJsonId)
    
    return (
      anggota?.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      anggota?.nis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      buku?.judul.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const peminjamanAktif = filteredPeminjaman.filter(p => !p.tanggalKembali)
  const peminjamanSelesai = filteredPeminjaman.filter(p => p.tanggalKembali)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Sistem Peminjaman Buku</h2>
          <p className="text-gray-600">Kelola peminjaman dan pengembalian buku perpustakaan</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari nama, NIS, atau judul..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Dialog open={isPinjamDialogOpen} onOpenChange={setIsPinjamDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setFormData({ anggotaId: 0, bukuJsonId: 0 })}>
                <Plus className="h-4 w-4 mr-2" />
                Pinjam Buku
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Pinjam Buku Baru</DialogTitle>
                <DialogDescription>
                  Pilih anggota dan buku yang akan dipinjam
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handlePinjam}>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="anggota">Anggota</Label>
                    <Select value={formData.anggotaId.toString()} onValueChange={(value) => setFormData({ ...formData, anggotaId: parseInt(value) })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih anggota" />
                      </SelectTrigger>
                      <SelectContent>
                        {anggotaData.map((anggota) => (
                          <SelectItem key={anggota.id} value={anggota.id.toString()}>
                            {anggota.nama} ({anggota.nis})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="buku">Buku</Label>
                    <Select value={formData.bukuJsonId.toString()} onValueChange={(value) => setFormData({ ...formData, bukuJsonId: parseInt(value) })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih buku" />
                      </SelectTrigger>
                      <SelectContent>
                        {bukuData.filter(buku => buku.stok > 0).map((buku) => (
                          <SelectItem key={buku.id} value={buku.id.toString()}>
                            {buku.judul} - {buku.penulis} (Stok: {buku.stok})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsPinjamDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button type="submit" disabled={!formData.anggotaId || !formData.bukuJsonId}>
                    Pinjam
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Peminjaman</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{peminjamanData.length}</div>
            <p className="text-xs text-muted-foreground">semua transaksi</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sedang Dipinjam</CardTitle>
            <Calendar className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{peminjamanAktif.length}</div>
            <p className="text-xs text-muted-foreground">buku aktif</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Selesai</CardTitle>
            <RotateCcw className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{peminjamanSelesai.length}</div>
            <p className="text-xs text-muted-foreground">sudah dikembalikan</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Anggota</CardTitle>
            <User className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{anggotaData.length}</div>
            <p className="text-xs text-muted-foreground">terdaftar</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabel Peminjaman Aktif */}
      <Card>
        <CardHeader>
          <CardTitle>Peminjaman Aktif</CardTitle>
          <CardDescription>
            Buku yang sedang dipinjam oleh anggota
          </CardDescription>
        </CardHeader>
        <CardContent>
          {peminjamanAktif.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada peminjaman aktif</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Anggota</TableHead>
                    <TableHead>Buku</TableHead>
                    <TableHead>Tanggal Pinjam</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {peminjamanAktif.map((peminjaman) => {
                    const anggota = getAnggotaById(peminjaman.anggotaId)
                    const buku = getBukuById(peminjaman.bukuJsonId)
                    
                    return (
                      <TableRow key={peminjaman.id}>
                        <TableCell className="font-medium">{peminjaman.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{anggota?.nama}</div>
                            <div className="text-sm text-gray-500">{anggota?.nis}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{buku?.judul}</div>
                            <div className="text-sm text-gray-500">{buku?.penulis}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(peminjaman.tanggalPinjam).toLocaleDateString('id-ID')}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Dipinjam</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPeminjaman(peminjaman)
                              setIsKembaliDialogOpen(true)
                            }}
                          >
                            <RotateCcw className="h-4 w-4 mr-1" />
                            Kembalikan
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabel Riwayat Peminjaman */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Peminjaman</CardTitle>
          <CardDescription>
            Semua transaksi peminjaman yang telah selesai
          </CardDescription>
        </CardHeader>
        <CardContent>
          {peminjamanSelesai.length === 0 ? (
            <div className="text-center py-8">
              <RotateCcw className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Belum ada riwayat peminjaman</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Anggota</TableHead>
                    <TableHead>Buku</TableHead>
                    <TableHead>Pinjam</TableHead>
                    <TableHead>Kembali</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {peminjamanSelesai.map((peminjaman) => {
                    const anggota = getAnggotaById(peminjaman.anggotaId)
                    const buku = getBukuById(peminjaman.bukuJsonId)
                    
                    return (
                      <TableRow key={peminjaman.id}>
                        <TableCell className="font-medium">{peminjaman.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{anggota?.nama}</div>
                            <div className="text-sm text-gray-500">{anggota?.nis}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{buku?.judul}</div>
                            <div className="text-sm text-gray-500">{buku?.penulis}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(peminjaman.tanggalPinjam).toLocaleDateString('id-ID')}
                        </TableCell>
                        <TableCell>
                          {peminjaman.tanggalKembali && 
                            new Date(peminjaman.tanggalKembali).toLocaleDateString('id-ID')
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant="default">Selesai</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog Konfirmasi Pengembalian */}
      <Dialog open={isKembaliDialogOpen} onOpenChange={setIsKembaliDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kembalikan Buku</DialogTitle>
            <DialogDescription>
              Konfirmasi pengembalian buku
            </DialogDescription>
          </DialogHeader>
          {selectedPeminjaman && (
            <div className="space-y-4">
              <div>
                <Label>Anggota</Label>
                <p className="font-medium">
                  {getAnggotaById(selectedPeminjaman.anggotaId)?.nama}
                </p>
              </div>
              <div>
                <Label>Buku</Label>
                <p className="font-medium">
                  {getBukuById(selectedPeminjaman.bukuJsonId)?.judul}
                </p>
              </div>
              <div>
                <Label>Tanggal Pinjam</Label>
                <p className="font-medium">
                  {new Date(selectedPeminjaman.tanggalPinjam).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsKembaliDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleKembali}>
              Konfirmasi Pengembalian
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}