// api/payment/create.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { name, amount, orderId } = req.body;
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  const encoded = Buffer.from(serverKey + ':').toString('base64');
  const isProduction = process.env.MIDTRANS_ENV === 'production';
  const baseUrl = isProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Basic ${encoded}` },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: amount },
        customer_details: { first_name: name },
        item_details: [{ id: 'PREMIUM_SUB', price: amount, quantity: 1, name: 'KucingKu.ai Premium – 1 Bulan' }],
        enabled_payments: ['qris','gopay','shopeepay','dana','bca_va','bni_va','bri_va','mandiri_va','indomaret','alfamart'],
        expiry: { unit: 'hours', duration: 2 }
      })
    });
    const data = await response.json();
    if (data.token) return res.status(200).json({ token: data.token });
    return res.status(400).json({ error: 'Failed', detail: data });
  } catch (e) {
    return res.status(500).json({ error: 'Payment unavailable' });
  }
}
