// Sessao: JWT guardado em cookie httpOnly (o JavaScript da pagina nao consegue ler).
// Contra CSRF, o JWT carrega um codigo que tambem vai no cookie legivel XSRF-TOKEN; o Angular
// devolve esse codigo no cabecalho X-XSRF-TOKEN e o middleware "csrf" compara os dois.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const COOKIE_SESSAO = 'hv_sessao';
const COOKIE_CSRF = 'XSRF-TOKEN';
const DURACAO_HORAS = 8;

function conferirSegredo() {
  if ((process.env.JWT_SECRET || '').length < 32) {
    throw new Error('JWT_SECRET ausente ou curto. Rode "npm run preparar" na pasta back.');
  }
}

// Navegadores aceitam cookie "secure" em http://localhost; so os testes da API desligam
const opcoes = () => ({ secure: process.env.NODE_ENV !== 'test', sameSite: 'strict', path: '/' });

function abrirSessao(res, usuario) {
  const csrf = crypto.randomBytes(24).toString('hex');
  const token = jwt.sign({ id: usuario.id, versao: usuario.versao_token, csrf }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: `${DURACAO_HORAS}h`,
  });
  const maxAge = DURACAO_HORAS * 60 * 60 * 1000;
  res.cookie(COOKIE_SESSAO, token, { ...opcoes(), httpOnly: true, maxAge });
  res.cookie(COOKIE_CSRF, csrf, { ...opcoes(), maxAge });
}

function fecharSessao(res) {
  res.clearCookie(COOKIE_SESSAO, { ...opcoes(), httpOnly: true });
  res.clearCookie(COOKIE_CSRF, opcoes());
}

function lerSessao(req) {
  try {
    return jwt.verify(req.cookies[COOKIE_SESSAO], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null; // sem cookie, expirado ou adulterado
  }
}

module.exports = { conferirSegredo, abrirSessao, fecharSessao, lerSessao };
