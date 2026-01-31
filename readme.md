# 🤖 WhatsApp Bot Notifier & POS Simulation

Project ini adalah sistem bot WhatsApp sederhana namun powerful yang dibangun menggunakan **Node.js** dan library **Baileys**. Project ini memiliki dua fungsi utama:
1.  **Interactive Bot**: Merespons chat user, menangani pendaftaran member sederhana, dan menampilkan menu informasi.
2.  **Notification API**: Menyediakan server HTTP untuk mengirim notifikasi WhatsApp secara programatik (contoh: struk pembayaran dari aplikasi Kasir/POS).

![NodeJS](https://img.shields.io/badge/Node.js-18+-green.svg)
![Baileys](https://img.shields.io/badge/Baileys-Latest-blue.svg)

## 🚀 Fitur Utama

### 1. Bot Interaktif (WhatsApp)
-   **Sapaan Otomatis**: Respon untuk "Halo", "Hi", "Ping" dengan mention user.
-   **Sistem Menu**: Ketik `menu` untuk melihat pilihan layanan.
-   **Pendaftaran Member (Session Flow)**:
    -   User mengetik `daftar` -> Bot tanya Nama -> Bot tanya Email -> Validasi & Konfirmasi.
    -   Data disimpan sementara di variable (RAM).
-   **QRIS Statis**: Fitur simulasi pembayaran (`bayar`) dengan mengirim gambar QRIS.

### 2. API Server (HTTP)
-   **Endpoint Pengiriman Pesan**: `POST /send-message` untuk mengirim pesan WA ke nomor tertentu.
-   Digunakan untuk integrasi dengan sistem lain (seperti contoh `simulasi_pos.js`).

## 🛠️ Teknologi yang Digunakan

-   **Runtime**: [Node.js](https://nodejs.org/)
-   **WA Library**: [@whiskeysockets/baileys](https://github.com/WhiskeySockets/Baileys) (Unofficial WhatsApp Web API)
-   **Server Framework**: [Express.js](https://expressjs.com/)
-   **Logging**: Pino
-   **Utility**: QRCode Terminal (untuk scan QR login)

## � Struktur Project

```text
sq-wa-bot-notif/
├── auth_info_baileys/  # Folder penyimpanan sesi login WA (dibuat otomatis)
├── index.js            # FILE UTAMA: Logic Bot & Server API
├── simulasi_pos.js     # Script simulasi aplikasi Kasir untuk test kirim notif
├── package.json        # Dependencies project
└── readme.md           # Dokumentasi ini
```

## 📋 Prasyarat

-   Node.js (Versi 18 atau lebih baru disarankan)
-   Aplikasi WhatsApp di HP (untuk scan QR Code)

## ⚙️ Instalasi & Cara Pakai

### Langkah 1: Instalasi
Clone repository atau download folder project ini, lalu install dependencies:

```bash
npm install
```

### Langkah 2: Menjalankan Bot
Jalankan file `index.js`. Ini akan menyalakan server API di port 3000 dan memulai koneksi ke WhatsApp.

```bash
node index.js
```

1.  Jika ini pertama kali, QR Code akan muncul di terminal.
2.  Buka WhatsApp di HP Anda -> Perangkat Tertaut -> Tautkan Perangkat.
3.  Scan QR Code di terminal.
4.  Jika berhasil, akan muncul pesan: `✅ WA Connected! Bot & API Siap.`

### Langkah 3: Tes Interaksi Bot (Chatting)
Coba kirim pesan ke nomor Bot dari HP lain (atau nomor sendiri):
-   `Halo`
-   `Menu`
-   `Daftar` (Ikuti langkah-langkahnya)
-   `Bayar`

### Langkah 4: Simulasi Kirim Notif (Integrasi API)
Project ini menyertakan `simulasi_pos.js` yang berpura-pura menjadi aplikasi Kasir (POS). Script ini akan mengirim struk transaksi ke WA Customer lewat bot.

1.  **Edit file** `simulasi_pos.js`:
    Cari baris berikut dan ubah `nomorWA` dengan nomor HP tujuan Anda (format: 628xxx, tanpa + atau 08):
    ```javascript
    customer: "Ryxen",
    nomorWA: "6289654404563", // <--- GANTI JADI NOMOR KAMU
    ```
2.  **Jalankan script simulasi** (Pastikan `index.js` masih jalan di terminal lain):
    ```bash
    node simulasi_pos.js
    ```
3.  Cek WhatsApp Anda, struk belanja akan masuk otomatis! 🧾

## � Dokumentasi API

Jika Anda ingin menghubungkan aplikasi Anda sendiri (Website, App Android, dll) ke bot ini:

**Endpoint:** `POST http://localhost:3000/send-message`

**Body (JSON):**
```json
{
  "number": "628123456789",
  "message": "Halo, ini pesan percobaan dari API!"
}
```

---
Dibuat untuk tujuan pembelajaran integrasi WhatsApp Bot dengan sistem notifikasi.
