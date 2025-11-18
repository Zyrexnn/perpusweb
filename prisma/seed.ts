import { db } from '@/lib/db'
import { hashPassword } from '@/utils/auth'

async function main() {
  console.log('Start seeding...')

  // Create admin user
  const adminPasswordHash = await hashPassword('admin123')
  const admin = await db.user.create({
    data: {
      username: 'admin',
      passwordHash: adminPasswordHash,
      role: 'ADMIN'
    }
  })
  console.log('Created admin user:', admin)

  // Tambah data anggota sample + user
  const anggota1 = await db.anggota.create({
    data: {
      nama: 'Ahmad Rizki',
      nis: '2021001',
      user: {
        create: {
          username: '2021001',
          passwordHash: await hashPassword('2021001'),
          role: 'STUDENT'
        }
      }
    }
  })

  const anggota2 = await db.anggota.create({
    data: {
      nama: 'Siti Nurhaliza',
      nis: '2021002',
      user: {
        create: {
          username: '2021002',
          passwordHash: await hashPassword('2021002'),
          role: 'STUDENT'
        }
      }
    }
  })

  const anggota3 = await db.anggota.create({
    data: {
      nama: 'Budi Santoso',
      nis: '2021003',
      user: {
        create: {
          username: '2021003',
          passwordHash: await hashPassword('2021003'),
          role: 'STUDENT'
        }
      }
    }
  })

  console.log('Created anggota:', { anggota1, anggota2, anggota3 })

  // Tambah data peminjaman sample
  const peminjaman1 = await db.peminjaman.create({
    data: {
      anggotaId: anggota1.id,
      bukuJsonId: 1, // Laskar Pelangi
      tanggalPinjam: new Date('2024-01-15'),
    }
  })

  const peminjaman2 = await db.peminjaman.create({
    data: {
      anggotaId: anggota2.id,
      bukuJsonId: 2, // Atomic Habits
      tanggalPinjam: new Date('2024-01-20'),
      tanggalKembali: new Date('2024-02-05'),
    }
  })

  const peminjaman3 = await db.peminjaman.create({
    data: {
      anggotaId: anggota3.id,
      bukuJsonId: 3, // A Brief History of Time
      tanggalPinjam: new Date('2024-02-01'),
    }
  })

  console.log('Created peminjaman:', { peminjaman1, peminjaman2, peminjaman3 })
  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })