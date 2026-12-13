# Catatan Arus Kas — versi Vercel

Web input arus kas (input manual + impor PDF bank) yang di-hosting di
Vercel dan menulis ke spreadsheet lama lewat Google Apps Script.

Link Apps Script **tidak ada di kode**. Ia disimpan sebagai environment
variable `WEBAPP_URL` di server Vercel, dan fungsi `api/kas.js`
meneruskan permintaan browser ke sana.

## Struktur

```
index.html      halaman web (design system Tactile Precision)
api/kas.js      fungsi server Vercel (proxy + cek PIN)
.env.example    contoh environment variable
vercel.json     konfigurasi Vercel
package.json
```

## Environment variables

Di Vercel: **Project → Settings → Environment Variables**, isi untuk
Production (dan Preview bila mau):

| Nama | Wajib | Isi |
|---|---|---|
| `WEBAPP_URL` | Ya | Link Web App Apps Script, berakhiran `/exec` |
| `KAS_PIN` | Disarankan | PIN bebas untuk membuka web |

Tanpa `KAS_PIN`, siapa pun yang tahu URL Vercel kamu bisa melihat dan
menginput ke spreadsheet. Dengan PIN, pengunjung diminta PIN sekali
lalu tersimpan di browsernya.

> Setelah menambah/mengubah env, lakukan **Redeploy** supaya terbaca.

## Cara upload ke Vercel

### Cara 1 — lewat GitHub (disarankan)

1. Buat repo baru di GitHub, mis. `catatan-arus-kas`.
2. Upload semua isi folder ini ke repo itu
   (`index.html`, folder `api`, `package.json`, `vercel.json`,
   `.env.example`, `README.md`). Jangan upload `.env.local`.
3. Buka https://vercel.com/new → **Import** repo tersebut.
4. Framework Preset: **Other**. Build Command dan Output Directory
   kosongkan saja (situs statis + fungsi `api/`).
5. Di bagian **Environment Variables** pada layar import, isi
   `WEBAPP_URL` dan `KAS_PIN`.
6. Klik **Deploy**. Selesai — kamu dapat URL seperti
   `https://catatan-arus-kas.vercel.app`.

Setiap push ke GitHub sesudahnya otomatis ter-deploy ulang.

### Cara 2 — lewat Vercel CLI

```bash
npm i -g vercel
cd catatan-arus-kas-vercel
vercel            # ikuti pertanyaan, pilih scope & nama project
vercel env add WEBAPP_URL production
vercel env add KAS_PIN production
vercel --prod
```

### Jalan lokal

```bash
cp .env.example .env.local   # lalu sesuaikan isinya
npx vercel dev
```

## Catatan

- Deployment Apps Script harus berakses **Anyone** agar fungsi Vercel
  bisa menghubunginya. Keamanannya dijaga `KAS_PIN` di sisi Vercel dan
  link `/exec` yang tidak pernah tampil ke pengunjung.
- Kalau link Apps Script berubah (deployment baru), cukup ubah env
  `WEBAPP_URL` di Vercel lalu Redeploy — kode tidak perlu disentuh.
- Data tetap masuk ke spreadsheet lama, tab `RIWAYAT_REKENING`,
  melanjutkan baris terakhir. Rumus NO dan SALDO tidak ditimpa.
# kasin
# kasin
# kasin
