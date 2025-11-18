"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Book as BookIcon, Eye } from "lucide-react"

interface Buku {
  id: number
  judul: string
  penulis: string
  kategori: string
  stok: number
  cover_image: string
}

interface TabelBukuProps {
  bukuData: Buku[]
  onPilihBuku?: (buku: Buku) => void
  mode?: "view" | "select"
}

export function TabelBuku({ bukuData, onPilihBuku, mode = "view" }: TabelBukuProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedKategori, setSelectedKategori] = useState("")

  const filteredBooks = bukuData.filter(buku => {
    const matchesSearch = buku.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         buku.penulis.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesKategori = !selectedKategori || buku.kategori === selectedKategori
    return matchesSearch && matchesKategori
  })

  const kategoriList = Array.from(new Set(bukuData.map(buku => buku.kategori)))

  const getStokBadgeVariant = (stok: number) => {
    if (stok <= 5) return "destructive"
    if (stok <= 10) return "secondary"
    return "default"
  }

  const getStokStatus = (stok: number) => {
    if (stok <= 5) return "Rendah"
    if (stok <= 10) return "Sedang"
    return "Tersedia"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookIcon className="h-5 w-5" />
          Daftar Buku Perpustakaan
        </CardTitle>
        <CardDescription>
          Total {bukuData.length} buku tersedia dalam sistem
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Cari judul atau penulis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kategori</option>
            {kategoriList.map(kategori => (
              <option key={kategori} value={kategori}>{kategori}</option>
            ))}
          </select>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Judul Buku</TableHead>
                <TableHead>Penulis</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Stok</TableHead>
                {mode === "select" && <TableHead>Aksi</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBooks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={mode === "select" ? 6 : 5} className="text-center py-8">
                    Tidak ada buku yang ditemukan
                  </TableCell>
                </TableRow>
              ) : (
                filteredBooks.map((buku) => (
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
                    {mode === "select" && (
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onPilihBuku?.(buku)}
                          disabled={buku.stok === 0}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Pilih
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Menampilkan {filteredBooks.length} dari {bukuData.length} buku
        </div>
      </CardContent>
    </Card>
  )
}