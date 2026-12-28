// Convites: link de uso unico para a pessoa criar ou redefinir a senha
const crypto = require('crypto');

const VALIDADE_DIAS = 7;
const hashDe = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Devolve o token (so aparece agora; no banco fica o hash). Convites anteriores deixam de valer.
async function criar(conexao, usuarioId) {
  const token = crypto.randomBytes(32).toString('hex');
  await conexao('convites').where({ usuario_id: usuarioId }).del();
  await conexao('convites').insert({
    usuario_id: usuarioId,
    token_hash: hashDe(token),
    expira_em: new Date(Date.now() + VALIDADE_DIAS * 24 * 60 * 60 * 1000),
  });
  return token;
}

// Marca como usado e devolve o id do usuario, ou null se nao vale mais.
// O update condicional garante que dois usos ao mesmo tempo nao passem os dois.
async function consumir(conexao, token) {
  const token_hash = hashDe(token);
  const usados = await conexao('convites')
    .where({ token_hash })
    .whereNull('usado_em')
    .where('expira_em', '>', new Date())
    .update({ usado_em: new Date() });
  if (!usados) return null;
  return (await conexao('convites').where({ token_hash }).first()).usuario_id;
}

module.exports = { criar, consumir };
