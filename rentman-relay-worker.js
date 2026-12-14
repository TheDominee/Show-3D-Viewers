// Rentman relay for the Stage Effects Show Viewer.
// Passes requests from the Show Viewer page on to api.rentman.net and adds the CORS headers
// Rentman leaves out. It stores nothing: the Rentman token travels with each request.
const ALLOWED = ['https://thedominee.github.io'];

export default {
  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    const ok = ALLOWED.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!ok) return new Response('Only the Show Viewer page can use this relay.', { status: 403, headers: cors });

    const url = new URL(req.url);
    const headers = { Accept: 'application/json', Authorization: req.headers.get('Authorization') || '' };
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    if (hasBody) headers['Content-Type'] = 'application/json';
    const r = await fetch('https://api.rentman.net' + url.pathname + url.search, {
      method: req.method, headers, body: hasBody ? await req.text() : undefined,
    });
    const out = new Headers(cors);
    out.set('Content-Type', r.headers.get('Content-Type') || 'application/json');
    return new Response(r.body, { status: r.status, headers: out });
  },
};
