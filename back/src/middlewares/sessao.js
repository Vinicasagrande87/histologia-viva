// Roda em toda requisicao: se houver um JWT valido, preenche req.usuario e req.sessao.
// Confere no banco que a conta continua ativa: desativar ou trocar o papel vale na hora.
const db = require('../db');
const { lerSessao } = require('../utils/token');

module.exports = async function sessao(req, res, next) {
  const payload = lerSessao(req);
  if (payload) {
    const usuario = await db('usuarios').where({ id: payload.id }).first();
    if (usuario?.ativo && !usuario.excluido_em && usuario.versao_token === payload.versao) {
      req.usuario = usuario;
      req.sessao = payload;
    }
  }
  next();
};
