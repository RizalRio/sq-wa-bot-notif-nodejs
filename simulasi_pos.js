// simulasi_pos.js
import axios from "axios";

// Konfigurasi target (Server Bot kita)
const BOT_API_URL = "http://localhost:3000/send-message";

// Data Transaksi Dummy
const transaksi = {
  id: "TRX-998877",
  customer: "Ryxen", // Nama customer
  nomorWA: "6289654404563", // GANTI DENGAN NOMOR HP KAMU!
  items: [
    { nama: "Kopi Susu Gula Aren", qty: 1, harga: 18000 },
    { nama: "Roti Bakar Coklat", qty: 1, harga: 15000 },
  ],
  total: 33000,
};

// Fungsi untuk men-generate struk belanja text
function buatStruk(trx) {
  let struk = `🧾 *STRUK PEMBAYARAN* 🧾\n`;
  struk += `Halo Kak *${trx.customer}*, terima kasih sudah berbelanja!\n\n`;
  struk += `No. Order: ${trx.id}\n`;
  struk += `------------------------------\n`;

  trx.items.forEach((item) => {
    struk += `${item.nama} (x${item.qty}) - Rp${item.harga}\n`;
  });

  struk += `------------------------------\n`;
  struk += `*TOTAL: Rp${trx.total}*\n`;
  struk += `\n_Simpan struk ini sebagai bukti._`;
  return struk;
}

// Fungsi utama simulasi
async function prosesTransaksi() {
  console.log("🔄 Memproses transaksi...");
  console.log(`🛒 Customer: ${transaksi.customer}`);
  console.log(`💰 Total: Rp${transaksi.total}`);

  // Ceritanya proses bayar sukses, sekarang kirim notif ke WA
  console.log("📡 Mengirim notifikasi ke WhatsApp...");

  try {
    const payload = {
      number: transaksi.nomorWA,
      message: buatStruk(transaksi),
    };

    const response = await axios.post(BOT_API_URL, payload);

    if (response.data.status === "success") {
      console.log("✅ SUKSES! Notifikasi terkirim ke customer.");
    } else {
      console.log("⚠️ Gagal mengirim notif:", response.data);
    }
  } catch (error) {
    console.error("❌ Error koneksi ke Bot Server:", error.message);
    console.log("Pastikan file index.js (Bot) sudah dijalankan!");
  }
}

// Jalankan simulasi
prosesTransaksi();
