/**
 * Perantara (proxy) Catatan Arus Kas di Vercel.
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables):
 *   WEBAPP_URL  (wajib)  Link Web App Google Apps Script, berakhiran /exec.
 *   KAS_PIN     (opsional) PIN untuk membuka web. Bila diisi, pengunjung
 *               diminta PIN sekali lalu tersimpan di browsernya.
 *               Sangat disarankan, karena siapa pun yang tahu URL Vercel
 *               bisa menginput ke spreadsheet bila PIN kosong.
 *
 * Link Apps Script hanya hidup di server ini, tidak pernah dikirim
 * ke browser pengunjung.
 */

const ALLOWED_ACTIONS = new Set(['getInitialData', 'appendTransactions']);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  }

  const webAppUrl = process.env.WEBAPP_URL;
  if (!webAppUrl) {
    return res.status(500).json({
      ok: false,
      error: 'Environment variable WEBAPP_URL belum diisi di Vercel.',
    });
  }

  const pin = process.env.KAS_PIN;
  if (pin && req.headers['x-kas-pin'] !== pin) {
    return res.status(401).json({ ok: false, error: 'PIN salah atau belum diisi.' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  if (!ALLOWED_ACTIONS.has(body.action)) {
    return res.status(400).json({ ok: false, error: 'Aksi tidak dikenal.' });
  }

  try {
    const upstream = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: body.action, rows: body.rows || [] }),
      redirect: 'follow',
    });
    const text = await upstream.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return res.status(502).json({
        ok: false,
        error:
          'Apps Script tidak mengembalikan JSON. Pastikan deployment Web App ' +
          'aksesnya "Anyone" dan link WEBAPP_URL berakhiran /exec.',
      });
    }
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: 'Gagal menghubungi Apps Script: ' + String(err && err.message || err),
    });
  }
}

function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}
