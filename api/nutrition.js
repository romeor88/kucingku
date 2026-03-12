// api/nutrition.js — Vercel Serverless Function
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { name, weight, age, condition, calories } = req.body;

  const system = `Kamu adalah ahli nutrisi kucing yang berbicara dalam Bahasa Indonesia.
Berikan rekomendasi makanan kucing yang realistis dan tersedia di Indonesia (Shopee/Tokopedia/pet shop lokal).
Response harus dalam format JSON yang valid saja, tidak ada teks lain.`;

  const prompt = `Rekomendasikan 4 makanan kucing terbaik untuk:
- Nama: ${name}
- Berat: ${weight}kg
- Usia: ${age}
- Kondisi: ${condition}
- Kebutuhan kalori: ${calories} kkal/hari

Kembalikan JSON:
{
  "foods": [
    { "name": "nama produk", "desc": "alasan singkat kenapa cocok", "price": "estimasi harga di Indonesia" },
    ...4 produk total, mix premium dan budget...
  ]
}

Sertakan brand yang umum dijual di Indonesia: Royal Canin, Whiskas, Bolt, ProPlan, Me-O, Fancy Feast, Snappy Tom, dll.`;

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
        max_tokens: 800,
        system,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || '{}';
    const clean = text.replace(/```json|```/g, '').trim();
    return res.status(200).json(JSON.parse(clean));
  } catch (err) {
    return res.status(500).json({ foods: [] });
  }
}
