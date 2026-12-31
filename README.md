<p align="center">
  <img src="./assets/notebook.webp" width="100%" alt="Tamz di halaman buku catatan bertuliskan Trying things. Breaking things. Learning things.">
</p>

<h1 align="center">Timtamz Toolbox</h1>

<p align="center">
  14 alat gratis buat urusan sehari-hari, Web3, desain, dan coding.<br>
  Semua input diproses langsung di browser.
</p>

<p align="center">
  <a href="https://timtaamz-devtools.vercel.app/"><strong>Buka website ↗</strong></a> &nbsp; · &nbsp;
  <a href="#alat-lanjutan">Alat lanjutan</a> &nbsp; · &nbsp;
  <a href="#pengembangan">Pengembangan</a> &nbsp; · &nbsp;
  <a href="https://github.com/timtaamz/timtaamz-devtools/issues">Laporkan bug</a>
</p>

## Mau bikin apa hari ini?

Pilih alat, lalu klik **Coba contoh** untuk melihat hasilnya. Setelah itu, ganti isinya dengan data sendiri.

| Kalau mau… | Pilih | Hasil |
| --- | --- | --- |
| Bagikan link lewat QR | **Bikin QR Code** | Gambar PNG yang bisa diunduh |
| Perkirakan biaya transaksi Ethereum | **Kalkulator Gas** | Estimasi dalam ETH dari jumlah gas dan harga Gwei yang kamu isi |
| Cek jam mint di Indonesia | **Waktu Mint** | Tanggal dan jam dalam UTC, WIB, WITA, dan WIT |
| Cari warna pendamping | **Palet Warna** | Lima variasi warna beserta kode HEX |

> [!TIP]
> Misalnya, jadwal mint tertulis **1 Januari 2027 pukul 18.00 UTC**. Buka **Waktu Mint** dan klik **Coba contoh**. Di Jakarta, mint dimulai **2 Januari pukul 01.00 WIB**. Tanggalnya sudah berganti!

## Alat lanjutan

Tekan <kbd>Ctrl</kbd> + <kbd>K</kbd> atau <kbd>⌘</kbd> + <kbd>K</kbd> untuk mencari alat berdasarkan nama atau kegunaannya.

| Kategori | Alat | Kegunaan |
| --- | --- | --- |
| **Web3** | Address Checker | Cek format dan checksum alamat wallet EVM. |
| | Unit Converter | Konversi ETH, Gwei, dan Wei tanpa pembulatan. |
| | ABI Decoder | Baca parameter kontrak Ethereum dari data hex. |
| **Design** | Color Studio | Cek HEX, RGB, HSL, dan kontras terhadap hitam atau putih. |
| | Markdown Studio | Lihat tampilan README sebelum dipasang di GitHub. |
| **Coding** | JSON Studio | Rapikan JSON dan temukan kesalahan format. |
| | Base64 Studio | Ubah teks ke Base64 atau kembalikan ke teks asli. |
| | Regex Playground | Cari pola dalam teks, misalnya alamat email. |
| | Timestamp Converter | Ubah angka Unix menjadi tanggal atau sebaliknya. |
| | Hash Generator | Buat sidik jari digital teks dengan SHA-256 atau Keccak-256. |

> [!IMPORTANT]
> Jangan masukkan *seed phrase* atau *private key*. Address Checker hanya memeriksa format alamat dan checksum. Pastikan sendiri siapa penerimanya sebelum mengirim aset.

<details>
<summary><strong>Batasan tiap alat</strong></summary>

- **Kalkulator Gas** memakai harga manual. Biaya aktual bisa berbeda dari estimasi.
- **ABI Decoder** mendukung `uint256`, `int256`, `address`, `bool`, `bytes32`, `string`, dan `bytes`. Pastikan urutan dan tipe parameternya sesuai kontrak.
- **Hash Generator** memakai Web Crypto untuk SHA-256. Keccak-256 berbeda dari SHA3-256.
- **Regex Playground** menampilkan maksimal 200 kecocokan. Pola yang rumit tetap bisa memperlambat browser.
- **Timestamp Converter** membaca angka dengan nilai absolut di bawah 100 miliar sebagai detik Unix. Angka lainnya dibaca sebagai milidetik.
- **Markdown Studio** menampilkan HTML mentah sebagai teks dan hanya mendukung sebagian sintaks Markdown.

</details>

## Pengembangan

<details>
<summary><strong>Jalankan di komputer sendiri</strong></summary>

Siapkan Node.js 20 atau lebih baru dan Python 3. Buka terminal di folder repo, lalu jalankan perintah berikut.

```sh
npm run check
python3 -m http.server 4173 --directory dist
```

Di Windows, gunakan `py -m http.server 4173 --directory dist` kalau perintah `python3` tidak tersedia.

Buka [localhost:4173](http://localhost:4173). Gunakan server lokal agar browser bisa memuat modul JavaScript. Jalankan ulang `npm run build` setelah mengubah kode sumber.

</details>

<details>
<summary><strong>Tes, build, dan kontribusi</strong></summary>

| Perintah | Fungsi |
| --- | --- |
| `npm test` | Jalankan unit test. |
| `npm run build` | Siapkan situs statis di folder `dist/`. |
| `npm run check` | Jalankan tes dan build berurutan. |

GitHub Actions menjalankan tes dan build untuk pull request ke `main`. Hasil build bisa diunduh dari bagian **Artifacts** dengan nama `timtaamz-devtools-preview`. Untuk hosting statis, gunakan isi folder `dist/`.

Saat melaporkan bug, sertakan langkah untuk mengulang masalah, hasil yang muncul, dan hasil yang diharapkan. Gunakan data contoh tanpa kredensial atau informasi pribadi. Untuk perbaikan kode, tambahkan tes yang relevan dan jalankan `npm run check` sebelum membuka pull request.

</details>

---

Ilustrasi dari [profil Timtaamz](https://github.com/timtaamz/timtaamz). Modul [QR Code](./src/qr.mjs) diadaptasi dari `qrcode-terminal/vendor/QRCode` karya Kazuhiko Arase.

[MIT License](./LICENSE) © 2027 Timtaamz &nbsp; · &nbsp; [Website](https://timtamz.vercel.app/) &nbsp; · &nbsp; [X](https://x.com/Timtamzz_) &nbsp; · &nbsp; [GitHub](https://github.com/timtaamz)
