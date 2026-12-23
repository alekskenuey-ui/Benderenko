// Cloudflare Worker: замість result.php. Секрет: SEVENLEADS_KEY.
// OFFERS — вміст offers.json (генерує add_landing.py), вставляється перед деплоєм.
const OFFERS = __OFFERS__;
const SITE = 'https://benderenko.shop';
const CRM = 'https://crm.7leads.xyz/api/order';

const page = (text, status) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">` +
  `<p>${text}</p><p><a href="javascript:history.back()">Назад</a></p>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const slug = url.searchParams.get('landing');
    if (request.method !== 'POST' || url.pathname !== '/order' || !Object.hasOwn(OFFERS, slug)) {
      return page('Не знайдено', 404);
    }
    if (request.headers.get('origin') !== SITE) return page('Заборонено', 403);

    const form = await request.formData();
    const field = (n) => String(form.get(n) || '').slice(0, 1000);
    const name = field('name').trim(), phone = field('phone').trim();
    if (!name || phone.replace(/\D/g, '').length < 9) return page('Перевірте ім\'я та телефон', 400);

    const order = new URLSearchParams(url.searchParams);  // як array_merge($_GET, $order)
    order.delete('landing');
    const data = {
      ...OFFERS[slug], key: env.SEVENLEADS_KEY, name, phone,
      domain: new URL(SITE).host, sub1: field('sub1'),
      uniqid: crypto.randomUUID().replace(/-/g, '').slice(0, 13),
      ip: request.headers.get('cf-connecting-ip') || '',
      time_vizit: field('time_vizit'), url_vizit: field('url_vizit'), referrer: field('referrer'),
    };
    for (const [k, v] of Object.entries(data)) order.set(k, v);

    let result = null;
    try {
      const response = await fetch(CRM, { method: 'POST', body: order });
      result = await response.json();
    } catch (e) {
      console.log('CRM не відповіла', e.message);
    }
    if (!result || result.error) {
      console.log('CRM відхилила заявку', JSON.stringify(result && result.error));
      return page('Не вдалося відправити заявку. Спробуйте ще раз за хвилину.', 502);
    }
    const next = new URL(`${SITE}/${slug}/thanks.html`);
    const pixel = url.searchParams.get('pixel');
    if (pixel) next.searchParams.set('pixel', pixel);
    return Response.redirect(next.toString(), 303);
  },
};
