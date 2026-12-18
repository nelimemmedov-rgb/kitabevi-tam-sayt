const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character];
  });

export const sendOrderNotification = async (order, user) => {
  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.ORDERS_EMAIL;

  if (!apiKey || !recipient) {
    console.info('Sifariş e-poçtu göndərilmədi: RESEND_API_KEY və ORDERS_EMAIL təyin edilməyib.');
    return;
  }

  const items = order.items.map((item) => ({
    name: item.book?.ad || 'Silinmiş kitab',
    quantity: item.say,
    total: (item.vahid_qiymet * item.say).toFixed(2),
  }));
  const itemRows = items
    .map((item) => `<li>${escapeHtml(item.name)} × ${item.quantity} — ${item.total} ₼</li>`)
    .join('');
  const itemLines = items.map((item) => `- ${item.name} x ${item.quantity} — ${item.total} AZN`).join('\n');
  const sender = process.env.ORDERS_FROM_EMAIL || 'KitabEvi <onboarding@resend.dev>';
  const orderId = String(order.id);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `kitabevi-order-${orderId}`,
    },
    body: JSON.stringify({
      from: sender,
      to: [recipient],
      subject: `Yeni KitabEvi sifarişi #${orderId}`,
      html: `
        <h2>Yeni sifariş #${orderId}</h2>
        <p><strong>Müştəri:</strong> ${escapeHtml(user.ad_soyad)} (${escapeHtml(user.email)})</p>
        <p><strong>Telefon:</strong> ${escapeHtml(order.telefon)}</p>
        <p><strong>Çatdırılma ünvanı:</strong> ${escapeHtml(order.catdirilma_unvani)}</p>
        <p><strong>Ödəniş:</strong> ${escapeHtml(order.odeme_usulu)}</p>
        <ul>${itemRows}</ul>
        <p><strong>Cəmi:</strong> ${Number(order.umumi_mebleg).toFixed(2)} ₼</p>
      `,
      text: [
        `Yeni KitabEvi sifarişi #${orderId}`,
        `Müştəri: ${user.ad_soyad} (${user.email})`,
        `Telefon: ${order.telefon}`,
        `Çatdırılma ünvanı: ${order.catdirilma_unvani}`,
        `Ödəniş: ${order.odeme_usulu}`,
        itemLines,
        `Cəmi: ${Number(order.umumi_mebleg).toFixed(2)} AZN`,
      ].join('\n'),
    }),
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new Error(`Resend e-poçt göndərişində xəta verdi (${response.status}): ${responseText.slice(0, 300)}`);
  }
};
