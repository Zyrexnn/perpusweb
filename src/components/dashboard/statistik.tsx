import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Book, Users, BookOpen, TrendingUp } from "lucide-react"

interface StatistikCardProps {
  title: string
  value: string | number
  description: string
  icon: React.ReactNode
  trend?: number
}

export function StatistikCard({ title, value, description, icon, trend }: StatistikCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">
          {description}
          {trend !== undefined && (
            <span className={`ml-1 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              ({trend > 0 ? '+' : ''}{trend}%)
            </span>
          )}
        </p>
      </CardContent>
    </Card>
  )
}

interface BukuKategoriChartProps {
  data: { [key: string]: number }
}

export function BukuKategoriChart({ data }: BukuKategoriChartProps) {
  const total = Object.values(data).reduce((a, b) => a + b, 0)
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Distribusi Buku per Kategori</CardTitle>
        <CardDescription>Total {total} buku dalam perpustakaan</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(data).map(([kategori, jumlah]) => {
            const percentage = total > 0 ? (jumlah / total) * 100 : 0
            return (
              <div key={kategori} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">{kategori}</Badge>
                  <span className="text-sm text-muted-foreground">{jumlah} buku</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{percentage.toFixed(1)}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function StokBukuChart({ bukuData }: { bukuData: any[] }) {
  const bukuRendah = bukuData.filter(buku => buku.stok <= 5).length
  const bukuSedang = bukuData.filter(buku => buku.stok > 5 && buku.stok <= 10).length
  const bukuTinggi = bukuData.filter(buku => buku.stok > 10).length
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Status Stok Buku</CardTitle>
        <CardDescription>Monitoring ketersediaan buku</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm">Stok Rendah (&lt;=5)</span>
            </div>
            <Badge variant="destructive">{bukuRendah}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-sm">Stok Sedang (6-10)</span>
            </div>
            <Badge variant="secondary">{bukuSedang}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Stok Tinggi (&gt;10)</span>
            </div>
            <Badge variant="default">{bukuTinggi}</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}