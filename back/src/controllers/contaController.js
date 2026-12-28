// Area do participante
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const { fecharSessao } = require('../utils/token');
const senhas = require('../services/senhaService');
const acessos = require('../services/acessoService');
const usuarios = require('../services/usuarioService');

// GET /conta - tudo que a tela da conta mostra
async function ver(req, res) {
  const { id } = req.usuario;
  const [listaAcessos, autorizacoes, pedidos] = await Promise.all([
    acessos.listarAcessos(id),
    acessos.listarAutorizacoes(id),
    acessos.listarPedidos(id),
  ]);
  res.json({ usuario: usuarios.dadosPublicos(req.usuario), acessos: listaAcessos, autorizacoes: autorizacoes.filter((a) => a.ativo), pedidos });
}

// PATCH /conta - nome e instituicao (o e-mail so o administrador muda)
async function atualizar(req, res) {
  const { id } = req.usuario;
  await db('usuarios').where({ id }).update({
    nome: v.texto(req.body.nome, 'o nome'),
    instituicao: v.texto(req.body.instituicao, 'a instituição', { obrigatorio: false }),
    updated_at: db.fn.now(),
  });
  res.json({ usuario: usuarios.dadosPublicos(await db('usuarios').where({ id }).first()) });
}

// DELETE /conta - exclusao pedida pela propria pessoa; exige a senha
async function excluir(req, res) {
  if (!(await senhas.conferir(req.usuario.senha_hash, String(req.body.senha || '')))) throw new AppError('Senha incorreta');
  await usuarios.excluir(req.usuario, req.usuario.id);
  fecharSessao(res);
  res.status(204).end();
}

module.exports = { ver, atualizar, excluir };
