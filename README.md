# 寺子屋 Terakoya

Aplikasi belajar bahasa Jepang lokal — dari Hiragana/Katakana sampai N3/N2,
berbasis struktur buku **Minna no Nihongo**. Punya sistem login, streak harian,
dan progres yang tersimpan di server sendiri (tidak ada data yang keluar dari
jaringanmu).

## Cara Menjalankan di Debian

### Opsi A — Langsung dengan Node.js

1. Pastikan Node.js sudah terpasang (versi 18 ke atas):
   ```bash
   node -v
   ```
   Kalau belum ada, install dulu, misalnya lewat NodeSource:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. Salin folder `terakoya` ini ke server, lalu masuk ke foldernya:
   ```bash
   cd terakoya
   npm install
   ```

3. Jalankan:
   ```bash
   npm start
   ```
   Server akan jalan di `http://<ip-debian-kamu>:3000`.

4. (Opsional) Supaya tetap jalan setelah logout / restart server, buat systemd
   service. Contoh `/etc/systemd/system/terakoya.service`:
   ```ini
   [Unit]
   Description=Terakoya - Belajar Bahasa Jepang
   After=network.target

   [Service]
   Type=simple
   User=namauser
   WorkingDirectory=/path/ke/terakoya
   ExecStart=/usr/bin/node server.js
   Restart=on-failure
   Environment=PORT=3000

   [Install]
   WantedBy=multi-user.target
   ```
   Lalu:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now terakoya
   ```

### Opsi B — Dengan Docker Compose

Kalau kamu sudah biasa pakai Docker Compose (seperti untuk Navidrome), ini
lebih simpel:

```bash
cd terakoya
docker compose up -d --build
```

Data pengguna akan tersimpan di folder `./data-store` di host, jadi aman
walau container dihapus/di-rebuild.

Untuk akses dari luar rumah, bisa disambungkan lewat Tailscale seperti
setup Navidrome kamu — tinggal akses `http://<tailscale-ip>:3000`.

## Struktur Proyek

```
terakoya/
├── server.js          # server Express + routing API
├── lib/store.js        # penyimpanan JSON + logika streak
├── data-store/         # db.json (dibuat otomatis, jangan dihapus manual)
├── public/
│   ├── index.html       # layar login + shell aplikasi
│   ├── style.css
│   ├── data.js          # semua konten: kana, kosakata, tata bahasa, tes
│   ├── items.js         # membangun kartu SRS dari data.js
│   └── app.js            # logika frontend
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## Cara Kerja Belajar, SRS, dan Streak

- **Kartu SRS**: setiap huruf kana, kosakata, dan soal latihan adalah satu kartu.
  Jawab benar → kartu naik box dan muncul lagi dengan jeda makin panjang
  (10 menit → 1 → 3 → 7 → 14 → 30 hari). Jawab salah → turun 2 box dan muncul
  lagi 10 menit kemudian; di dalam sesi, kartu yang salah diulang di akhir.
- **Progres %** = rata-rata box semua kartu (box 5 = 100%). Naiknya sengaja
  bertahap karena butuh beberapa kali review di hari berbeda. Kartu "dikuasai"
  = box 4 ke atas.
- **Target harian** (default 10 jawaban, bisa diubah di tab Statistik). Streak
  bertambah saat target tercapai, bukan sekadar membuka aplikasi.
- **Streak freeze**: melewatkan tepat satu hari diselamatkan otomatis, maksimal
  sekali per 7 hari. Bolong lebih dari itu → streak mulai lagi dari 1.
- **Pilihan jawaban di-blur** dulu supaya kamu mencoba mengingat sebelum melihat
  opsi (bisa dimatikan di Pengaturan). Referensi konsep: halaman "How it works"
  di japanesevocab.
- **Latihan Ekstra** tetap dihitung untuk target harian tapi tidak mengubah
  jadwal SRS.
- Zona waktu: container diset `TZ=Asia/Jakarta` supaya hari berganti jam 00:00
  WIB. Kalau jalan langsung dengan Node, zona waktu mengikuti sistem Debian-mu
  (cek `timedatectl`).
- Semua data ada di `data-store/db.json`; backup cukup salin file itu. Akun
  versi lama tetap bisa dipakai (field baru ditambahkan otomatis, kartu SRS
  mulai dari nol).

## Menambah Konten

Semua materi (kosakata, tata bahasa, soal kuis, tabel kana) ada di satu
file: `public/data.js`. Tinggal tambahkan entri baru mengikuti format yang
sudah ada — tidak perlu menyentuh `app.js` untuk konten baru dalam
kelompok yang sudah ada.

## Catatan Keamanan

Aplikasi ini didesain untuk dipakai di jaringan lokal/pribadi (misalnya
lewat Tailscale). Kalau mau expose ke internet publik, sebaiknya taruh di
belakang reverse proxy dengan HTTPS (mis. Caddy/Nginx) dan pertimbangkan
menambah rate-limiting pada endpoint login.
