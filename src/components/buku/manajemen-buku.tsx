"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Search, Plus, Edit, Trash2, Book, AlertTriangle } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

interface Buku {
  id: number
  judul: string
  penulis: string
  kategori: string
  stok: number
  cover_image?: string
}

interface FormBuku {
  judul: string
  penulis: string
  kategori: string
  stok: number
}

export function ManajemenBuku() {
  const [bukuData, setBukuData] = useState<Buku[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBuku, setEditingBuku] = useState<Buku | null>(null)
  const [formData, setFormData] = useState<FormBuku>({ judul: "", penulis: "", kategori: "", stok: 0 })
  const [error, setError] = useState("")
  const { token } = useAuth()

  useEffect(() => {
    loadBuku()
  }, [])

  const loadBuku = async () => {
    try {
      const response = await fetch('/api/buku', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setBukuData(data.data || [])
      }
    } catch (error) {
      console.error('Error loading buku:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    try {
      const url = editingBuku ? `/api/buku/${editingBuku.id}` : '/api/buku'
      const method = editingBuku ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      
      if (data.success) {
        await loadBuku()
        setIsDialogOpen(false)
        setEditingBuku(null)
        setFormData({ judul: "", penulis: "", kategori: "", stok: 0 })
      } else {
        setError(data.message)
      }
    } catch (error) {
      console.error('Error saving buku:', error)
      setError('Terjadi kesalahan saat menyimpan data')
    }
  }

  const handleEdit = (buku: Buku) => {
    setEditingBuku(buku)
    setFormData({ 
      judul: buku.judul, 
      penulis: buku.penulis, 
      kategori: buku.kategori, 
      stok: buku.stok 
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/buku/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const data = await response.json()
      
      if (data.success) {
        await loadBuku()
      } else {
        setError(data.message)
      }
    } catch (error) {
      console.error('Error deleting buku:', error)
      setError('Terjadi kesalahan saat menghapus data')
    }
  }

  const filteredBuku = bukuData.filter(buku =>
    buku.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
    buku.penulis.toLowerCase().includes(searchTerm.toLowerCase()) ||
    buku.kategori.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStokBadgeVariant = (stok: number) => {
    if (stok <= 5) return "destructive"
    if (stok <= 10) return "secondary"
    return "default"
  }

  const getStokStatus = (stok: number) => {
    if (stok <= 5) return "Kritis"
    if (stok <= 10) return "Rendah"
    return "Tersedia"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header dengan Search dan Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Manajemen Buku</h2>
          <p className="text-gray-600">Kelola data buku perpustakaan (Admin Only)</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari judul, penulis, atau kategori..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingBuku(null)
                setFormData({ judul: "", penulis: "", kategori: "", stok: 0 })
                setError("")
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Buku
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingBuku ? 'Edit Buku' : 'Tambah Buku Baru'}
                </DialogTitle>
                <DialogDescription>
                  {editingBuku ? 'Perbarui data buku yang ada' : 'Masukkan data buku baru'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                      {error}
                    </div>
                  )}
                  <div>
                    <Label htmlFor="judul">Judul Buku</Label>
                    <Input
                      id="judul"
                      value={formData.judul}
                      onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                      placeholder="Masukkan judul buku"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="penulis">Penulis</Label>
                    <Input
                      id="penulis"
                      value={formData.penulis}
                      onChange={(e) => setFormData({ ...formData, penulis: e.target.value })}
                      placeholder="Masukkan nama penulis"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="kategori">Kategori</Label>
                    <Input
                      id="kategori"
                      value={formData.kategori}
                      onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                      placeholder="Masukkan kategori buku"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="stok">Stok</Label>
                    <Input
                      id="stok"
                      type="number"
                      value={formData.stok}
                      onChange={(e) => setFormData({ ...formData, stok: parseInt(e.target.value) })}
                      placeholder="Masukkan jumlah stok"
                      min="0"
                      required
                    />
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button type="submit">
                    {editingBuku ? 'Update' : 'Simpan'}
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
            <CardTitle className="text-sm font-medium">Total Buku</CardTitle>
            <Book className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bukuData.length}</div>
            <p className="text-xs text-muted-foreground">judul buku</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stok Kritis</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bukuData.filter(buku => buku.stok <= 5).length}
            </div>
            <p className="text-xs text-muted-foreground">buku dengan stok ≤ 5</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stok</CardTitle>
            <Book className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bukuData.reduce((sum, buku) => sum + buku.stok, 0)}
            </div>
            <p className="text-xs text-muted-foreground">total semua buku</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Badge variant="secondary">Online</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100%</div>
            <p className="text-xs text-muted-foreground">API aktif</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabel Buku */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Buku</CardTitle>
          <CardDescription>
            Menampilkan {filteredBuku.length} dari {bukuData.length} buku
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredBuku.length === 0 ? (
            <div className="text-center py-8">
              <Book className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {searchTerm ? 'Tidak ada buku yang ditemukan' : 'Belum ada buku terdaftar'}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Judul</TableHead>
                    <TableHead>Penulis</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBuku.map((buku) => (
                    <TableRow key={buku.id}>
                      <TableCell className="font-medium">{buku.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{buku.judul}</div>
                        </div>
                      </TableCell>
                      <TableCell>{buku.penulis}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{buku.kategori}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStokBadgeVariant(buku.stok)}>
                          {buku.stok} ({getStokStatus(buku.stok)})
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">Tersedia</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(buku)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Buku?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus buku "{buku.judul}"? 
                                  Tindakan ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(buku.id)}>
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}