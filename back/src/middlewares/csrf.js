// Requisicoes que alteram algo, com sessao aberta, precisam do cabecalho X-XSRF-TOKEN correto
const crypto = require('crypto');

module.exports = function csrf(req, res, next) {
  if (!req.sessao || ['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const recebido = Buffer.from(String(req.headers['x-xsrf-token'] || ''));
  const esperado = Buffer.from(req.sessao.csrf);
  if (recebido.length !== esperado.length || !crypto.timingSafeEqual(recebido, esperado)) {
    return res.status(403).json({ erro: 'Sua sessão mudou. Recarregue a página e tente de novo.' });
  }
  return next();
};
