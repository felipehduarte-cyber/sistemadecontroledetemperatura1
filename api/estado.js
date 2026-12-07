// Estado compartilhado do CPD + verificação da senha do ADM (Vercel Serverless Function).
// Banco: Upstash Redis (plano gratuito, pelo Marketplace da Vercel). Sem banco, responde 503 e o site usa só o navegador local.
const crypto = require('crypto');
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOK = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'cpd:estado';
// Mesma senha atual do site. Para trocar: defina ADM_HASH (SHA-256 da nova senha) nas variáveis de ambiente.
const HASH = process.env.ADM_HASH || 'db2b070c1e23bc7b751125eb0756f495d036a861dd8f809cf7ceeca54b8a6c27';

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOK }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}
function senhaOk(s) {
  const h = crypto.createHash('sha256').update(String(s || ''), 'utf8').digest();
  return crypto.timingSafeEqual(h, Buffer.from(HASH, 'hex'));
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOK) return res.status(503).json({ erro: 'banco não configurado' });
  try {
    if (req.method === 'GET') {
      const v = await redis(['GET', KEY]);
      return res.status(200).json({ estado: v ? JSON.parse(v) : null });
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!senhaOk(b.senha)) return res.status(401).json({ erro: 'senha incorreta' });
      if (!b.estado) return res.status(200).json({ ok: true }); // só login
      const e = b.estado;
      const limpo = {
        falhaDesde: Number(e.falhaDesde) || null,
        reparoDesde: Number(e.reparoDesde) || null,
        tRep: Number(e.tRep) || 0,
        mudo: e.mudo === true,
      };
      await redis(['SET', KEY, JSON.stringify(limpo)]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ erro: 'método não permitido' });
  } catch (err) {
    return res.status(500).json({ erro: 'falha no servidor' });
  }
};
