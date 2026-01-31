// index.js - FINAL VERSION (UPGRADE SESSION)
import {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} from "@whiskeysockets/baileys";
import pino from "pino";
import express from "express";
import qrcode from "qrcode-terminal";

// --- KONFIGURASI SERVER API ---
const app = express();
const port = 3000;
app.use(express.json());

// --- DATABASE SEMENTARA (RAM) ---
let sock; // Variabel koneksi WA
let userSession = {}; // Tempat simpan data pendaftaran sementara

// --- FUNGSI UTAMA BOT WA ---
async function connectToWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState("auth_info_baileys");

  sock = makeWASocket({
    logger: pino({ level: "silent" }),
    printQRInTerminal: false, // Kita handle QR manual
    auth: state,
  });

  // 1. Handle Koneksi (Connect/Disconnect/QR)
  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("\n--- SCAN QR DI BAWAH INI ---");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("🔴 Koneksi putus, mencoba reconnect...", shouldReconnect);
      if (shouldReconnect) connectToWhatsApp();
    } else if (connection === "open") {
      console.log("✅ WA Connected! Bot & API Siap.");
    }
  });

  sock.ev.on("creds.update", saveCreds);

  // 2. Handle Pesan Masuk (OTAK BOT)
  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0];

    // Pastikan pesan bukan dari bot sendiri & ada isinya
    if (!m.key.fromMe && m.message) {
      const remoteJid = m.key.remoteJid;
      // Ambil text pesan (baik text biasa atau reply)
      const textPesan = (
        m.message.conversation ||
        m.message.extendedTextMessage?.text ||
        ""
      ).trim();
      const command = textPesan.toLowerCase();
      const pengirim = remoteJid.split("@")[0]; // Ambil nomor HP

      // --- A. CEK APAKAH USER SEDANG DALAM SESI PENDAFTARAN? ---
      if (userSession[remoteJid]) {
        const session = userSession[remoteJid];

        // Step 1: User baru saja kirim NAMA
        if (session.step === "TANYA_NAMA") {
          session.nama = textPesan;
          session.step = "TANYA_EMAIL";
          await sock.sendMessage(remoteJid, {
            text: `Halo ${session.nama}! 👋\nSekarang, ketik alamat Email kamu:`,
          });
        }
        // Step 2: User baru saja kirim EMAIL
        else if (session.step === "TANYA_EMAIL") {
          if (!textPesan.includes("@")) {
            await sock.sendMessage(remoteJid, {
              text: "⚠️ Format email salah! Harus ada @. Coba lagi.",
            });
            return;
          }
          session.email = textPesan;
          session.step = "KONFIRMASI";

          const summary = `📝 *KONFIRMASI DATA*\n\nNama: ${session.nama}\nEmail: ${session.email}\n\nKetik *YA* untuk simpan, atau *BATAL* untuk cancel.`;
          await sock.sendMessage(remoteJid, { text: summary });
        }
        // Step 3: User konfirmasi
        else if (session.step === "KONFIRMASI") {
          if (command === "ya") {
            await sock.sendMessage(remoteJid, {
              text: "✅ Data berhasil disimpan! Terima kasih sudah mendaftar.",
            });
            // Di sini bisa tambah codingan simpan ke Database beneran
            delete userSession[remoteJid]; // Hapus sesi
          } else if (command === "batal") {
            await sock.sendMessage(remoteJid, {
              text: "❌ Pendaftaran dibatalkan.",
            });
            delete userSession[remoteJid];
          } else {
            await sock.sendMessage(remoteJid, {
              text: "Mohon jawab YA atau BATAL.",
            });
          }
        }
        return; // Stop di sini, jangan jalankan command di bawah
      }

      // --- B. JIKA TIDAK ADA SESI (COMMAND BIASA) ---
      console.log(`📩 Chat dari ${pengirim}: ${textPesan}`);

      // Logic Halo (Pakai Mention)
      if (command === "halo" || command === "hi" || command === "ping") {
        await sock.sendMessage(remoteJid, {
          text: `Halo @${pengirim}! 👋\nSelamat datang di *Ryxen Store*.\n\nKetik *MENU* untuk opsi layanan.`,
          mentions: [remoteJid],
        });
      }

      // Logic Menu
      else if (command === "menu") {
        const textMenu =
          `🤖 *MENU UTAMA* 🤖\n\n` +
          `1️⃣ Daftar Member (Fitur Baru!)\n` +
          `2️⃣ Bayar / QRIS\n` +
          `3️⃣ Info Bot`;
        await sock.sendMessage(remoteJid, { text: textMenu });
      }

      // Logic Pilihan 1: Daftar (Mulai Sesi)
      else if (command === "1" || command === "daftar") {
        userSession[remoteJid] = { step: "TANYA_NAMA", nama: "", email: "" };
        await sock.sendMessage(remoteJid, {
          text: "🚀 *FORMULIR PENDAFTARAN*\n\nSiapa nama lengkap kamu?",
        });
      }

      // Logic Pilihan 2: Bayar (Kirim Gambar)
      else if (command === "2" || command === "bayar") {
        await sock.sendMessage(remoteJid, { text: "Mengambil QRIS... 🔄" });
        await sock.sendMessage(remoteJid, {
          image: {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/QR_code_for_mobile_English_Wikipedia.svg/1200px-QR_code_for_mobile_English_Wikipedia.svg.png",
          },
          caption: "Silakan scan QRIS di atas untuk pembayaran. 💸",
        });
      }

      // Logic Pilihan 3: Info
      else if (command === "3") {
        await sock.sendMessage(remoteJid, {
          text: "Bot ini dibuat pakai Node.js & Baileys Library.",
        });
      }
    }
  });
}

// --- API ENDPOINTS (BUAT POS SIMULASI) ---
app.get("/", (req, res) => res.send("Server WA Aktif"));

app.post("/send-message", async (req, res) => {
  try {
    const { number, message } = req.body;
    if (!number || !message)
      return res.status(400).json({ status: "error", message: "Data kurang" });

    if (!sock)
      return res
        .status(500)
        .json({ status: "error", message: "WA belum connect" });

    const formattedNumber = number + "@s.whatsapp.net";
    await sock.sendMessage(formattedNumber, { text: message });

    res.json({ status: "success", message: "Terkirim" });
  } catch (e) {
    res.status(500).json({ status: "error", message: e.message });
  }
});

// Jalankan Server
app.listen(port, () => {
  console.log(`🚀 Server API jalan di http://localhost:${port}`);
  connectToWhatsApp();
});
