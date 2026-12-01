# Panduan Pengguna (User Manual) — Portal Layanan Publik Pemkab Lamongan

Selamat datang di **Portal Layanan Publik Pemerintah Kabupaten Lamongan**. Panduan ini menjelaskan seluruh fitur dan cara menggunakan antarmuka web portal untuk mencari layanan publik, menjelajahi peta interaktif, dan melihat direktori wisata, industri, serta dinas di Kabupaten Lamongan.

---

## 1. Gambaran Umum Antarmuka

Portal ini dirancang responsif untuk perangkat desktop, tablet, dan ponsel. Bagian utama halaman terdiri dari:

1. **Header Portal**: Menampilkan logo Kabupaten Lamongan, judul portal (`PEMKAB LAMONGAN`), serta foto Bupati dan Wakil Bupati Lamongan (pada layar desktop `>= 1100px`, foto pimpinan tampil di sisi kiri dan kanan halaman saat berada di tab **Beranda**).
2. **Bilah Pencarian Global**: Kotak pencarian untuk menyaring layanan dan titik lokasi secara langsung.
3. **Navigasi Utama (`Beranda`, `Peta`, `Layanan`, `Lapor`)**:
   - Pada **desktop**, navigasi berada di bagian tengah header dan otomatis berpindah menjadi tombol mengambang di pojok kiri atas saat Anda masuk ke mode **Peta**.
   - Pada **layar kecil/ponsel**, navigasi juga tersedia di bilah bawah layar (*bottom navigation*).
4. **Peta Interaktif Lamongan**: Peta 3D bergaya ilustrasi yang menampilkan titik-titik lokasi layanan, wisata, industri, dan instansi pemerintah.
5. **Panel Siklus Hidup Warga & Kategori**: Panel di bawah peta untuk memilih tahapan kehidupan warga atau berpindah ke kategori **Pariwisata**, **Industri**, dan **Dinas**.

![Tampilan Utama Portal Beranda](docs/images/01-beranda-overview.png)

---

## 2. Navigasi Utama

Gunakan menu navigasi utama untuk berpindah tampilan:

| Tab | Fungsi |
| :--- | :--- |
| **Beranda** | Tampilan utama yang menggabungkan **Peta Interaktif** di bagian atas dan **Panel Siklus Hidup Warga & Kategori** di bagian bawah. |
| **Peta** | Memfokuskan tampilan ke **Peta Interaktif** secara penuh (foto samping disembunyikan dan menu navigasi berpindah ke sudut kiri atas pada desktop). |
| **Layanan** | Membuka **Katalog Layanan Publik** dalam bentuk tabel lengkap dengan filter tahapan siklus dan tautan langsung ke masing-masing layanan. |
| **Lapor** | Menu tab yang tersedia di bilah navigasi. *(Catatan: pada versi frontend saat ini, memilih tab Lapor tetap menampilkan tata letak Beranda karena halaman formulir pengaduan khusus belum diaktifkan).* |

![Mode Peta Penuh dengan Navigasi Mengambang](docs/images/02-peta-mode.png)

---

## 3. Pencarian Global (`Cari layanan publik...`)

Bilah pencarian dapat digunakan di seluruh tampilan:

1. Ketik kata kunci pada kolom **"Cari layanan publik..."**.
2. **Pada tab Beranda / Peta**: Pin pada peta akan langsung tersaring sesuai kata kunci yang cocok dengan nama layanan atau nama lokasi pada kategori yang sedang aktif.
3. **Pada tab Layanan**: Bilah pencarian otomatis berpindah ke header tabel katalog dan menyaring daftar baris layanan secara real-time.
4. Klik tombol **`✕`** di sisi kanan kotak pencarian untuk menghapus kata kunci dan menampilkan semua data kembali.
5. Pada layar kecil (`< 1100px`), bilah pencarian di header akan otomatis ringkas/tersembunyi saat Anda menggulir halaman ke bawah melewati area peta.

---

## 4. Menggunakan Peta Interaktif

Peta interaktif menampilkan lokasi di Kabupaten Lamongan lengkap dengan animasi mobil yang melintas di jalan utama.

### 4.1 Memfilter Pin Berdasarkan Kategori
Pin yang muncul di peta mengikuti kategori yang sedang aktif pada panel di bawah peta:
- **Siklus hidup warga**: Menampilkan pin layanan publik sesuai tahapan siklus hidup yang dipilih (atau seluruh tahapan jika mode *Tampilkan Semua Layanan* aktif).
- **Pariwisata**: Menampilkan pin destinasi wisata (berwarna kuning/amber, sebagian memiliki ikon animasi).
- **Industri**: Menampilkan pin pelaku industri dan IKM/UMKM (berwarna biru).
- **Dinas**: Menampilkan pin dinas, badan, instansi vertikal, dan kantor kecamatan (berwarna ungu).

### 4.2 Memilih Pin & Mengelola Klaster (*Cluster*)
- **Klik Pin Tunggal**: Menyorot pin tersebut di peta. Jika Anda berada di kategori *Siklus hidup warga*, kartu layanan yang sesuai di bawah peta juga ikut disorot.
- **Pin Klaster (Lingkaran Berangka)**: Ketika beberapa lokasi berdekatan pada tingkat zoom rendah, pin akan otomatis digabungkan menjadi satu pin klaster berisi jumlah lokasi.
  - Klik pin klaster untuk membuka **daftar lokasi** di dalamnya.
  - Klik salah satu nama lokasi di daftar untuk menyorot pin tersebut, klik **`✕`** untuk menutup daftar, atau klik **"Perbesar peta"** untuk langsung memperbesar (*zoom in*) dan memusatkan peta ke area klaster tersebut.

![Peta Interaktif dan Popover Klaster Lokasi](docs/images/03-peta-cluster.png)

### 4.3 Kontrol Peta
Di sekitar area peta tersedia beberapa tombol kontrol:

- **Perbesar (`+`) / Perkecil (`-`)**: Mengatur tingkat pembesaran peta antara `1x` hingga `3x` (bertahap `0.5x`).
- **Reset (ikon panah melingkar)**: Mengembalikan ukuran peta ke `1x` dan posisi ke tengah.
- **Tombol Arah / Joystick (`▲ ◀ ▶ ▼`)**: Menggeser tampilan peta ke atas, kiri, kanan, atau bawah. Tombol ini aktif saat peta dalam kondisi diperbesar (`zoom > 1x`).
- **Geser dengan Mouse (*Drag*)**: Pada layar desktop (`>= 768px`), Anda juga dapat mengeklik dan menyeret area peta saat kondisi diperbesar (`zoom > 1x`).
- **Sembunyikan / Tampilkan Label (ikon huruf `T`)**: Menampilkan atau menyembunyikan teks label nama di bawah setiap pin peta agar peta lebih bersih saat banyak pin tampil.
- **Putar / Jeda Animasi Mobil (ikon Play/Pause)**: Menghentikan sementara atau menjalankan kembali animasi mobil di jalan peta (serta membekukan animasi ikon SVG). Preferensi ini tersimpan otomatis di browser Anda.

---

## 5. Menjelajahi Siklus Hidup Warga & Kategori

Bagian bawah halaman **Beranda** menyediakan dua jenis penjelajahan:

![Panel Siklus Hidup Warga dan Kategori](docs/images/04-lifecycle-stages.png)

### 5.1 Tab Kategori
Di bagian atas panel terdapat tab kategori: **Siklus hidup warga**, **Pariwisata**, **Industri**, dan **Dinas**.
- Klik tab untuk mengganti daftar kartu dan pin peta yang ditampilkan.
- Gunakan tombol panah kiri (`<`) dan kanan (`>`) di ujung tab kategori jika layar sempit untuk menggulir daftar kategori.

### 5.2 Siklus Hidup Warga
Saat kategori **Siklus hidup warga** aktif:
1. **Pilih Tahapan Kehidupan**: Tersedia 5 tahapan pada jalur siklus hidup (*rail*):
   - **Kelahiran** (contoh: *Akta Kelahiran Online*, *Kartu Identitas Anak*)
   - **Sekolah** (contoh: *Cari Sekolah Terdekat*, *Info Beasiswa Pelajar*)
   - **KTP & Kuliah** *(tahap default)* (contoh: *Cari Layanan KTP Digital*, *Daftar Beasiswa Lamongan Gempur*)
   - **Kerja** (contoh: *Info Lowongan Kerja*, *Izin Usaha Online*)
   - **Lansia** (contoh: *Layanan Lansia*, *Bantuan Sosial*)
2. **Cara Berpindah Tahap**:
   - Klik langsung ikon/label tahap pada jalur siklus.
   - Klik tombol panah **`<`** atau **`>`** di sisi kiri/kanan jalur.
   - Geser (*swipe*) secara horizontal pada area jalur siklus.
3. **Tombol "Tampilkan Semua Layanan"**:
   - Klik tombol ini di kanan judul `SIKLUS HIDUP WARGA` untuk menonaktifkan filter tahap dan menampilkan seluruh layanan serta seluruh pin layanan di peta sekaligus.
   - Klik kembali saat berstatus **`✓ Semua Layanan (Aktif)`** untuk kembali ke tampilan per tahap.
4. **Kartu Layanan**:
   - Di bawah jalur siklus terdapat kartu-kartu layanan sesuai tahap yang dipilih. Klik kartu yang memiliki tautan untuk membuka halaman layanan terkait di tab browser baru.

### 5.3 Daftar Pariwisata, Industri, dan Dinas
Saat memilih tab **Pariwisata**, **Industri**, atau **Dinas**, panel akan menampilkan daftar kartu vertikal untuk kategori tersebut. Klik kartu yang memiliki tautan aktif untuk membukanya di tab baru, dan lihat lokasi lengkapnya pada peta di atas.

---

## 6. Katalog Layanan Publik (Tab `Layanan`)

Tab **Layanan** menyajikan seluruh layanan publik dalam format tabel yang mudah dipindai:

![Katalog Layanan Publik pada Tab Layanan](docs/images/05-layanan-catalog.png)

1. **Penghitung Layanan**: Badge di samping judul `Katalog Layanan Publik` menunjukkan jumlah layanan yang cocok dengan filter saat ini (misalnya `12 Layanan`).
2. **Filter Tahapan**: Klik pil filter di atas tabel (**Semua Layanan**, **Kelahiran**, **Sekolah**, **KTP & Kuliah**, **Kerja**, **Lansia**) untuk membatasi daftar berdasarkan tahapan siklus hidup.
3. **Kolom Tabel**:
   - **Icon**: Ikon kategori layanan.
   - **Nama Layanan**: Judul layanan beserta pratinjau tautan eksternal (jika tersedia).
   - **Tahapan Siklus**: Badge tahapan siklus hidup layanan.
   - **Aksi**:
     - **Buka Layanan ↗**: Membuka situs layanan resmi di tab baru (jika layanan memiliki URL eksternal).
     - **Lihat Info**: Memilih informasi layanan terkait jika tidak memiliki URL eksternal.

---

## 7. Catatan Ketersediaan Data

- Secara default, portal mengambil data dinamis dari server backend (`/api/web-settings`, `/api/services`, `/api/services/map`, `/api/pariwisata`, `/api/pariwisata/map`, `/api/industri/map`, dan `/api/dinas/map`).
- Jika koneksi ke backend tidak tersedia, tampilan **Peta**, **Kartu Siklus Hidup**, dan **Daftar Kategori** secara otomatis menggunakan data cadangan (*fallback*) lokal sehingga portal tetap dapat dijelajahi. Untuk tabel **Katalog Layanan** pada tab **Layanan**, daftar layanan membutuhkan respons dari endpoint `/api/services`.
