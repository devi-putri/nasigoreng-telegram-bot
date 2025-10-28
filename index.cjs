// ==========================================
// 🤖 NASI GORENG CINTA BOT 🍳
// Versi Fix: Multi Menu + Multi Porsi + Nota + Fallback
// ==========================================

const TelegramBot = require("node-telegram-bot-api");

// === MASUKKAN TOKEN TELEGRAM KAMU DI SINI ===
const token = "8384965295:AAF6dTwRXckaMihMCpqnH7lhCD359p3qgCA"; // ⚠️ Ganti dengan token dari BotFather

// Jalankan bot
const bot = new TelegramBot(token, { polling: true });

// Simpan pesanan per pengguna
const userOrders = {};

console.log("✅ Bot Nasi Goreng Cinta aktif!");

// Error handler agar tidak keluar error polling kosong
bot.on("polling_error", (err) => {
  console.log("⚠️ Terjadi error polling:", err.message || err);
});

// =============================
// Handler Pesan
// =============================
bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = (msg.text || "").toLowerCase().trim();
  const userName = msg.from.first_name || "Pembeli";

  // 1️⃣ Salam Awal
  if (text.includes("halo") || text.includes("hai")) {
    bot.sendMessage(
      chatId,
      `Halo ${userName}! 👋\nSelamat datang di *Nasi Goreng Cinta* 🍳\n\nKetik *menu* untuk melihat daftar makanan kami.`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // 2️⃣ Menu
  if (text.includes("menu")) {
    bot.sendMessage(
      chatId,
      `🍳 *Menu Nasi Goreng Cinta* 🍽️

🍚 *Nasi Goreng*
1️⃣ Nasi Goreng Spesial — Rp15.000
2️⃣ Nasi Goreng Pete — Rp14.000
3️⃣ Nasi Goreng Seafood — Rp17.000
4️⃣ Nasi Goreng Ikan Asin — Rp16.000

🍜 *Kwetiau & Mie*
5️⃣ Kwetiau Seafood — Rp18.000
6️⃣ Kwetiau Ayam — Rp16.000
7️⃣ Mie Goreng — Rp13.000
8️⃣ Mie Kuah — Rp13.000
9️⃣ Bihun Goreng — Rp13.000
🔟 Bihun Kuah Seafood — Rp17.000

☕ *Minuman*
11️⃣ Teh Anget — Rp5.000
12️⃣ Kopi — Rp6.000
13️⃣ Jahe Susu — Rp7.000
14️⃣ Es Teh — Rp5.000
15️⃣ Es Teh Lemon — Rp7.000

💬 Ketik nomor menu dan jumlah porsi, contoh:
• *1 2 porsi*
• *3 1 porsi*
• Setelah selesai, ketik *pesan* untuk mencetak nota.`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // 3️⃣ Daftar Menu
  const daftarMenu = {
    1: { nama: "Nasi Goreng Spesial", harga: 15000 },
    2: { nama: "Nasi Goreng Pete", harga: 14000 },
    3: { nama: "Nasi Goreng Seafood", harga: 17000 },
    4: { nama: "Nasi Goreng Ikan Asin", harga: 16000 },
    5: { nama: "Kwetiau Seafood", harga: 18000 },
    6: { nama: "Kwetiau Ayam", harga: 16000 },
    7: { nama: "Mie Goreng", harga: 13000 },
    8: { nama: "Mie Kuah", harga: 13000 },
    9: { nama: "Bihun Goreng", harga: 13000 },
    10: { nama: "Bihun Kuah Seafood", harga: 17000 },
    11: { nama: "Teh Anget", harga: 5000 },
    12: { nama: "Kopi", harga: 6000 },
    13: { nama: "Jahe Susu", harga: 7000 },
    14: { nama: "Es Teh", harga: 5000 },
    15: { nama: "Es Teh Lemon", harga: 7000 },
  };

  // 4️⃣ Deteksi input seperti "1 2 porsi" atau "3 x2"
  const match = text.match(/^(\d{1,2})\s*(\d+)?\s*(porsi|x|pcs|bungkus)?$/);

  if (match && daftarMenu[match[1]]) {
    const menuId = parseInt(match[1]);
    const jumlah = parseInt(match[2]) || 1;
    const { nama, harga } = daftarMenu[menuId];

    if (!userOrders[chatId]) userOrders[chatId] = [];
    const total = harga * jumlah;

    userOrders[chatId].push({ menu: nama, harga, jumlah, total });

    bot.sendMessage(
      chatId,
      `✅ Ditambahkan: *${jumlah} porsi ${nama}* (Rp${total.toLocaleString("id-ID")})\n\nKetik menu lain untuk tambah pesanan atau *pesan* untuk checkout.`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // 5️⃣ Checkout
  if (text.includes("pesan")) {
    const orders = userOrders[chatId];
    if (!orders || orders.length === 0) {
      bot.sendMessage(chatId, `⚠️ Kamu belum memilih menu. Ketik *menu* dulu ya.`, {
        parse_mode: "Markdown",
      });
      return;
    }

    let totalBayar = 0;
    let daftarPesanan = "";
    orders.forEach((item, i) => {
      totalBayar += item.total;
      daftarPesanan += `${i + 1}. ${item.menu} x${item.jumlah} = Rp${item.total.toLocaleString("id-ID")}\n`;
    });

    const noTransaksi = "TRX" + Math.floor(Math.random() * 1000000);
    const tanggal = new Date().toLocaleString("id-ID");

    const nota = `
🧾 *NOTA PEMBELIAN NASI GORENG CINTA* 🍳
──────────────────────────────
👤 Nama: ${userName}
📅 Tanggal: ${tanggal}
──────────────────────────────
${daftarPesanan}
💵 *Total Bayar:* Rp${totalBayar.toLocaleString("id-ID")}
──────────────────────────────
🧾 No. Transaksi: ${noTransaksi}
📍 Alamat: Jl. Nara No.12, Yuseong, South Korea
──────────────────────────────
Terima kasih telah membeli di *Nasi Goreng Cinta* ❤️`;

    bot.sendMessage(chatId, nota, { parse_mode: "Markdown" });
    delete userOrders[chatId];
    return;
  }

  // 6️⃣ Lokasi
  if (text.includes("lokasi") || text.includes("alamat")) {
    bot.sendMessage(
      chatId,
      `📍 *Alamat Nasi Goreng Cinta:*\nJl. Nara No.12, Yuseong, South Korea\n\n🕒 Buka: 10.00 - 22.00 WIB\n☎️ Hubungi admin: ketik *hubungi admin*`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // 7️⃣ Admin
  if (text.includes("hubungi admin") || text.includes("admin")) {
    bot.sendMessage(
      chatId,
      `📞 *Hubungi Admin Nasi Goreng Cinta:*\n👩‍💼 Nama: Admin Cinta\n📱 WhatsApp: wa.me/6281234567891\n📧 Email: nasigorengcinta@gmail.com`,
      { parse_mode: "Markdown" }
    );
    return;
  }

  // 8️⃣ Fallback (pesan tidak dikenali)
  bot.sendMessage(
    chatId,
    `🤖 Aku gak paham maksudmu, ${userName} 😅\n\nCoba ketik salah satu:\n• *menu* — lihat daftar makanan\n• *lokasi* — info tempat\n• *hubungi admin* — kontak admin\n• *pesan* — checkout pesananmu`,
    { parse_mode: "Markdown" }
  );
});
