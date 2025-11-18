# Perpustakaan Sekolah - Sistem Manajemen Digital

Aplikasi perpustakaan sekolah modern dengan integrasi API eksternal untuk manajemen buku dan sistem peminjaman yang komprehensif.

## 🚀 Fitur Utama

### 📚 Manajemen Buku
- **Integrasi API Eksternal**: Data buku diambil dari API GraphQL eksternal
- **Update Stok Real-time**: Stok buku otomatis terupdate saat pinjam/kembali
- **Fallback System**: Data JSON lokal sebagai cadangan jika API gagal
- **Kategori & Filter**: Organisasi buku berdasarkan kategori
- **Status Stok**: Indikator visual untuk ketersediaan buku

### 👥 Manajemen Anggota
- **CRUD Lengkap**: Create, Read, Update, Delete anggota
- **Autentikasi Terintegrasi**: Setiap anggota memiliki akun user
- **Role-based Access**: Admin dan Student dengan hak akses berbeda
- **Validasi NIS**: Nomor Induk Siswa unik untuk setiap anggota

### 📖 Sistem Peminjam
- **Validasi Peminjaman**: Maksimal 3 buku per siswa
- **Batas Waktu**: 14 hari maksimal peminjaman
- **Status Overdue**: Notifikasi untuk peminjaman terlambat
- **Riwayat Lengkap**: Tracking semua transaksi peminjaman
- **Role-based**: Admin kelola semua, student hanya data sendiri

### 🔐 Keamanan & Autentikasi
- **JWT Authentication**: Token-based authentication
- **Password Hashing**: bcrypt untuk keamanan password
- **Role Management**: ADMIN dan STUDENT roles
- **Session Management**: HTTP-only cookies untuk keamanan
- **Input Validation**: Zod schema validation

## 🛠️ Teknologi

### Backend
- **Next.js 15** dengan App Router
- **TypeScript 5** untuk type safety
- **Prisma ORM** dengan SQLite (development) / PostgreSQL (production)
- **GraphQL Integration** dengan `graphql-request`
- **JWT Authentication** dengan `jsonwebtoken`
- **Password Security** dengan `bcryptjs`

### Frontend
- **React 18** dengan Server Components
- **Tailwind CSS** untuk styling
- **shadcn/ui** component library
- **Lucide React** untuk icons
- **React Context** untuk state management

### Database
- **SQLite** untuk development lokal
- **PostgreSQL** untuk production
- **Prisma Migrations** untuk version control
- **Seeded Data** untuk testing

## 📋 Instalasi & Setup

### Prerequisites
- Node.js 18+ 
- npm atau yarn
- Git

### Langkah Instalasi

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd perpustakaan-sekolah
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env dengan konfigurasi Anda:
   # - Database URL
   # - External API Key
   # - JWT Secret
   ```

4. **Database Setup**
   ```bash
   # Generate Prisma Client
   npx prisma generate
   
   # Push schema ke database
   npm run db:push
   
   # Seed data awal
   npx tsx prisma/seed.ts
   ```

5. **Jalankan Aplikasi**
   ```bash
   npm run dev
   ```

## 🔧 Konfigurasi

### Environment Variables
```bash
# Database
DATABASE_URL="file:./dev.db" # Development
# DATABASE_URL="postgresql://user:password@localhost:5432/perpustakaan_db" # Production

# External API
EXTERNAL_API_URL="http://prisma-data.net/graphql"
EXTERNAL_API_KEY="your-api-key-here"

# Authentication
JWT_SECRET="your-jwt-secret-here"
JWT_EXPIRES_IN="7d"

# Next.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"
```

### Database Schema
```prisma
model Anggota {
  id        Int      @id @default(autoincrement())
  nama      String   
  nis       String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  peminjaman Peminjaman[]
  user       User?
}

model Peminjaman {
  id             Int       @id @default(autoincrement())
  anggotaId      Int
  bukuJsonId     Int
  tanggalPinjam  DateTime  @default(now())
  tanggalKembali DateTime?
  anggota        Anggota   @relation(fields: [anggotaId], references: [id])
}

model User {
  id           Int      @id @default(autoincrement())
  username     String   @unique
  passwordHash String   @map("password_hash")
  role         String   @default("STUDENT")
  anggotaId    Int?     @unique @map("anggota_id")
  anggota      Anggota? @relation(fields: [anggotaId], references: [id])
}
```

## 📱 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/change-password` - Ubah password
- `GET /api/auth/me` - Get current user info

### Anggota Management
- `GET /api/anggota` - List semua anggota (Admin only)
- `POST /api/anggota` - Tambah anggota + user (Admin only)
- `PUT /api/anggota/[id]` - Update anggota (Admin only)
- `DELETE /api/anggota/[id]` - Hapus anggota (Admin only)

### Buku Management
- `GET /api/buku` - List buku dari API eksternal

### Peminjaman Management
- `GET /api/peminjaman` - List peminjaman (role-based)
- `POST /api/peminjaman` - Pinjam buku (Student only)
- `PUT /api/peminjaman/[id]/kembali` - Kembalikan buku (Admin only)

## 👤 Akun Demo

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: Administrator

### Student Accounts
- **Username**: `2021001`
- **Password**: `2021001`
- **Role**: Student

- **Username**: `2021002`
- **Password**: `2021002`
- **Role**: Student

- **Username**: `2021003`
- **Password**: `2021003`
- **Role**: Student

## 🔒 Keamanan

### Authentication Flow
1. User login dengan username & password
2. Server validasi dan hash password
3. JWT token generated dan disimpan di HTTP-only cookie
4. Token digunakan untuk API calls berikutnya
5. Token otomatis expired setelah 7 hari

### Role-based Access Control
- **ADMIN**: Akses penuh ke semua fitur
- **STUDENT**: Akses terbatas ke data sendiri
- **Middleware**: Setiap API endpoint dilindungi dengan auth middleware

### Data Validation
- **Zod Schemas**: Input validation di server dan client
- **Type Safety**: TypeScript interfaces untuk semua data
- **Error Handling**: Consistent error response format

## 🚀 Deployment

### Vercel Deployment
1. **Setup Environment**
   ```bash
   # Di Vercel dashboard, tambahkan environment variables:
   # - DATABASE_URL (PostgreSQL)
   # - EXTERNAL_API_KEY
   # - JWT_SECRET
   # - NEXTAUTH_URL
   ```

2. **Build & Deploy**
   ```bash
   npm run build
   # Deploy ke Vercel
   ```

### Environment Production
- **Database**: PostgreSQL direkomendasikan
- **API**: External API endpoint yang stabil
- **HTTPS**: Wajib untuk production
- **CORS**: Sesuaikan dengan domain production

## 🧪 Testing

### Manual Testing
1. **Login Test**: Coba login dengan akun demo
2. **CRUD Operations**: Test semua fitur create, read, update, delete
3. **Role Testing**: Pastikan role-based access berfungsi
4. **API Integration**: Test koneksi ke API eksternal

### API Testing
```bash
# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'

# Test get buku
curl -X GET http://localhost:3000/api/buku \
  -H "Authorization: Bearer <token>"
```

## 📊 Performance & Monitoring

### Best Practices
- **Caching**: External API response di-cache 5 menit
- **Error Handling**: Graceful fallback untuk API failures
- **Loading States**: Skeleton components untuk better UX
- **Pagination**: Untuk data yang besar
- **Rate Limiting**: Protection dari brute force attacks

### Monitoring
- **Logs**: Comprehensive error logging
- **Performance**: Response time tracking
- **Database**: Query optimization dengan Prisma
- **API Health**: External API availability checks

## 🤝 Contributing

### Development Workflow
1. Fork repository
2. Create feature branch: `git checkout -b feature/nama-fitur`
3. Make changes dengan proper testing
4. Commit changes: `git commit -m "Add: fitur baru"`
5. Push dan buat Pull Request

### Code Standards
- **TypeScript**: Strict type checking
- **ESLint**: Code quality enforcement
- **Prettier**: Code formatting
- **Conventional Commits**: Standardized commit messages

## 📝 License

MIT License - Lihat file LICENSE untuk detail lengkap

## 🆘 Support

### Documentation
- **API Docs**: `/api/docs` endpoint
- **User Guide**: Manual pengguna untuk fitur-fitur
- **Troubleshooting**: Common issues dan solutions

### Contact
- **Issues**: GitHub Issues untuk bug reports
- **Discussions**: GitHub Discussions untuk pertanyaan
- **Email**: support@perpustakaan-sekolah.id

---

**Note**: Aplikasi ini dikembangkan dengan ❤️ untuk mendukung sistem pendidikan Indonesia.