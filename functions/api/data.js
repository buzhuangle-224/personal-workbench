const KEYS = ['resources', 'goals', 'templates', 'ideas'];

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS
    }
  });
}

function valid(data) {
  return data && KEYS.every(key => Array.isArray(data[key]));
}

export async function onRequestGet({ env }) {
  try {
    const row = await env.DB.prepare('SELECT payload FROM app_data WHERE id = ?')
      .bind('main')
      .first();
    return json(row ? JSON.parse(row.payload) : null);
  } catch (error) {
    return json({ ok: false, error: String(error) }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    if (!valid(data)) return json({ ok: false }, 400);

    await env.DB.prepare(`
      INSERT INTO app_data (id, payload)
      VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET payload = excluded.payload
    `).bind('main', JSON.stringify(data)).run();

    return json({ ok: true });
  } catch (error) {
    return json({ ok: false, error: String(error) }, 500);
  }
}
