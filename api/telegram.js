export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const { name = '', phone = '', roles = [] } = req.body || {};

    const BOT_TOKEN = process.env.TG_BOT_TOKEN;
    const CHAT_ID = process.env.TG_CHAT_ID;
    if (!BOT_TOKEN || !CHAT_ID) {
      return res.status(500).json({ error: 'Server not configured: TG_BOT_TOKEN/TG_CHAT_ID missing' });
    }

    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
    const msg = [
      '<b>Новая заявка с сайта КиберZona</b>',
      `<b>Имя:</b> ${esc(name) || '—'}`,
      `<b>Телефон:</b> ${esc(phone) || '—'}`,
      `<b>Вакансия:</b> ${roles && roles.length ? esc(roles.join(', ')) : '—'}`,
      `<i>Время:</i> ${esc(new Date().toLocaleString())}`
    ].join('\n');

    const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text: msg, parse_mode: 'HTML', disable_web_page_preview: true })
    });

    if (!tgRes.ok) {
      const text = await tgRes.text().catch(() => '');
      return res.status(502).json({ error: 'Telegram API error', detail: text });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}


