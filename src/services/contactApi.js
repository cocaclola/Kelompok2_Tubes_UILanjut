const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const DEFAULT_WEB3FORMS_ACCESS_KEY = '05dbfb13-1bcd-4c3b-95fa-1e8560487598';

export const WEB3FORMS_ACCESS_KEY = (
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || DEFAULT_WEB3FORMS_ACCESS_KEY
).trim();

export async function sendContactMessage({ nama, email, pesan, botcheck = false }) {
  if (!WEB3FORMS_ACCESS_KEY) {
    throw new Error('Access key Web3Forms belum dikonfigurasi.');
  }

  const trimmedNama = nama.trim();
  const trimmedEmail = email.trim();
  const trimmedPesan = pesan.trim();

  let response;
  try {
    response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Pesan Kontak dari ${trimmedNama} — Portofolio Kelompok 2`,
        from_name: 'Portofolio Kelompok 2',
        name: trimmedNama,
        email: trimmedEmail,
        message: trimmedPesan,
        botcheck: Boolean(botcheck)
      })
    });
  } catch {
    throw new Error(
      'Tidak dapat menghubungi server Web3Forms. Periksa koneksi internetmu lalu coba lagi.'
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || `Gagal mengirim pesan (HTTP ${response.status}). Silakan coba lagi.`
    );
  }

  return data;
}
