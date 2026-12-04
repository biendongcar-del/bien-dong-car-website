const origin = 'https://biendongcar-del.github.io';
const headers = {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store', 'Vary':'Origin'};
const json = (data,status) => Response.json(data,{status,headers});

async function readInput(request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error();
  const bytes = [];
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    if (bytes.length + value.length > 4096) { await reader.cancel(); throw Error(); }
    bytes.push(...value);
  }
  return JSON.parse(new TextDecoder().decode(new Uint8Array(bytes)));
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/quote') return json({},404);
    if (request.headers.get('Origin') !== origin) return json({},403);
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers});
    if (request.method !== 'POST') return json({},405);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json({},415);
    try {
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || !env.RATE_LIMIT || !env.N8N_SECRET || !env.N8N_HEADER) return json({},503);
      if (!(await env.RATE_LIMIT.limit({key:ip})).success) return json({},429);
      let input;
      try { input = await readInput(request); } catch { return json({},400); }
      if (!input || !['vi','en','zh','ko'].includes(input.language)) return json({},400);
      const payload = {language: input.language, source:'website', intent:'quote'};
      for (const name of ['pickup','destination','vehicle','trip_type']) {
        if (typeof input[name] !== 'string' || !input[name].trim() || input[name].length>200) return json({},400);
        payload[name] = input[name].trim();
      }
      const target = new URL(env.N8N_URL);
      if (target.origin !== 'https://biendongcar.app.n8n.cloud' || !/^\/webhook(?:-test)?\//.test(target.pathname)) return json({},503);
      const upstream = await fetch(target,{method:'POST',redirect:'error',signal:AbortSignal.timeout(50000),headers:{'Content-Type':'application/json',[env.N8N_HEADER]:env.N8N_SECRET},body:JSON.stringify(payload)});
      if (!upstream.ok) return json({},502);
      const data = await upstream.json();
      if (typeof data.message !== 'string' || !data.message.trim()) return json({},502);
      return json({message:data.message},200);
    } catch { return json({},503); }
  }
};
