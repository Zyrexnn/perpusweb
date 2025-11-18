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
import { Search, Plus, Edit, Trash2, Users } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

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

interface FormAnggota {
  nama: string
  nis: string
}

export function ManajemenAnggota() {
  const [anggotaData, setAnggotaData] = useState<Anggota[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAnggota, setEditingAnggota] = useState<Anggota | null>(null)
  const [formData, setFormData] = useState<FormAnggota>({ nama: "", nis: "" })
  const [error, setError] = useState("")
  const { token } = useAuth()

  useEffect(() => {
    loadAnggota()
  }, [])

  const loadAnggota = async () => {
    try {
      const response = await fetch('/api/anggota', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      if (data.success) {
        setAnggotaData(data.data)
      }
    } catch (error) {
      console.error('Error loading anggota:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    try {
      const url = editingAnggota ? `/api/anggota/${editingAnggota.id}` : '/api/anggota'
      const method = editingAnggota ? 'PUT' : 'POST'
      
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
        await loadAnggota()
        setIsDialogOpen(false)
        setEditingAnggota(null)
        setFormData({ nama: "", nis: "" })
      } else {
        setError(data.message)
      }
    } catch (error) {
      console.error('Error saving anggota:', error)
      setError('Terjadi kesalahan saat menyimpan data')
    }
  }

  const handleEdit = (anggota: Anggota) => {
    setEditingAnggota(anggota)
    setFormData({ nama: anggota.nama, nis: anggota.nis })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/anggota/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      const data = await response.json()
      
      if (data.success) {
        await loadAnggota()
      } else {
        setError(data.message)
      }
    } catch (error) {
      console.error('Error deleting anggota:', error)
      setError('Terjadi kesalahan saat menghapus data')
    }
  }

  const filteredAnggota = anggotaData.filter(anggota =>
    anggota.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    anggota.nis.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
          <h2 className="text-2xl font-bold">Manajemen Anggota</h2>
          <p className="text-gray-600">Kelola data anggota perpustakaan sekolah</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari nama atau NIS..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingAnggota(null)
                setFormData({ nama: "", nis: "" })
                setError("")
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Anggota
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingAnggota ? 'Edit Anggota' : 'Tambah Anggota Baru'}
                </DialogTitle>
                <DialogDescription>
                  {editingAnggota ? 'Perbarui data anggota yang ada' : 'Masukkan data anggota baru'}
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
                    <Label htmlFor="nama">Nama Lengkap</Label>
                    <Input
                      id="nama"
                      value={formData.nama}
                      onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                      placeholder="Masukkan nama lengkap"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="nis">Nomor Induk Siswa (NIS)</Label>
                    <Input
                      id="nis"
                      value={formData.nis}
                      onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                      placeholder="Masukkan NIS"
                      required
                    />
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button type="submit">
                    {editingAnggota ? 'Update' : 'Simpan'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistik Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Anggota</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{anggotaData.length}</div>
            <p className="text-xs text-muted-foreground">siswa terdaftar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Anggota Baru</CardTitle>
            <Plus className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {anggotaData.filter(a => {
                const createdAt = new Date(a.createdAt)
                const thirtyDaysAgo = new Date()
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                return createdAt > thirtyDaysAgo
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">30 hari terakhir</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Badge variant="secondary">Aktif</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">100%</div>
            <p className="text-xs text-muted-foreground">sistem online</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabel Anggota */}
      <Card>
        <CardHeader>
          <CardTitle>Daftar Anggota</CardTitle>
          <CardDescription>
            Menampilkan {filteredAnggota.length} dari {anggotaData.length} anggota
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAnggota.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {searchTerm ? 'Tidak ada anggota yang ditemukan' : 'Belum ada anggota terdaftar'}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nama Lengkap</TableHead>
                    <TableHead>NIS</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Tanggal Daftar</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAnggota.map((anggota) => (
                    <TableRow key={anggota.id}>
                      <TableCell className="font-medium">{anggota.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{anggota.nama}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{anggota.nis}</Badge>
                      </TableCell>
                      <TableCell>
                        {anggota.user?.username || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={anggota.user?.role === 'ADMIN' ? 'default' : 'secondary'}>
                          {anggota.user?.role || 'STUDENT'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(anggota.createdAt).toLocaleDateString('id-ID')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(anggota)}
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
                                <AlertDialogTitle>Hapus Anggota?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus anggota "{anggota.nama}"? 
                                  Tindakan ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(anggota.id)}>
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