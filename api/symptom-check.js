// api/symptom-check.js — Vercel Serverless Function
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { name, symptoms, age, breed, gender, duration, urgency, type } = req.body;
  const isPremium = type === 'premium';

  const system = `Kamu adalah dokter hewan AI bernama Dr. Kucing yang ahli dalam kesehatan kucing. 
Kamu berbicara dalam Bahasa Indonesia yang hangat, jelas, dan mudah dipahami oleh pemilik kucing awam.
Selalu ingatkan bahwa ini hanya panduan awal dan bukan pengganti dokter hewan sungguhan.
Response kamu harus dalam format JSON yang valid.`;

  const prompt = isPremium
    ? `Berikan diagnosa PREMIUM lengkap untuk kucing bernama ${name}.
Gejala: ${symptoms}

Kembalikan JSON dengan format:
{
  "premiumHtml": "<div class='result-section'><h4>💊 Penanganan di Rumah</h4><p>...</p></div><div class='result-section'><h4>🏥 Kapan Harus ke Dokter Hewan?</h4><p>...</p></div><div class='result-section'><h4>🔬 Kemungkinan Diagnosis</h4><ul class='tip-list'><li>...</li></ul></div>"
}

Isi dengan informasi yang berguna dan spesifik. Sebut nama ${name} langsung.`

    : `Analisa gejala kucing bernama ${name}:
- Usia: ${age || 'tidak diketahui'}
- Ras: ${breed || 'tidak diketahui'}
- Jenis kelamin: ${gender || 'tidak diketahui'}
- Gejala: ${symptoms}
- Sudah berapa lama: ${duration || 'tidak diketahui'}
- Tingkat kekhawatiran pemilik: ${urgency || 'normal'}

Kembalikan JSON dengan format TEPAT ini (tidak ada teks lain):
{
  "urgencyLevel": "rendah" atau "sedang" atau "tinggi",
  "diagnosis": "penjelasan 2-3 kalimat tentang kemungkinan penyebab, sebut nama ${name}",
  "tips": ["tip 1", "tip 2", "tip 3", "tip 4"]
}

urgencyLevel "tinggi" hanya jika benar-benar darurat. Gunakan bahasa yang tenang dan reassuring.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Symptom check error:', err);
    return res.status(500).json({
      urgencyLevel: 'sedang',
      diagnosis: 'Tidak dapat memproses saat ini. Silakan coba lagi.',
      tips: ['Amati kondisi kucing', 'Pastikan minum cukup', 'Hubungi dokter hewan jika memburuk']
    });
  }
}
