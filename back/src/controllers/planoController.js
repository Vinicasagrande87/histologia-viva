// Planos (administrador)
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const historico = require('../services/historicoService');

const publico = (p) => ({ id: p.id, nome: p.nome, descricao: p.descricao, preco_centavos: p.preco_centavos, duracao_dias: p.duracao_dias, ativo: Boolean(p.ativo) });

// GET /planos
async function listar(req, res) {
  res.json((await db('planos').orderBy('nome').orderBy('id')).map(publico));
}

// Campos presentes no corpo, ja validados
function lerCampos(corpo) {
  const dados = {};
  if (corpo.nome !== undefined) dados.nome = v.texto(corpo.nome, 'o nome');
  if (corpo.descricao !== undefined) dados.descricao = v.texto(corpo.descricao, 'a descrição', { obrigatorio: false, max: 1000 });
  if (corpo.preco_centavos !== undefined) dados.preco_centavos = v.inteiro(corpo.preco_centavos, 'o preço');
  if (corpo.duracao_dias !== undefined) dados.duracao_dias = corpo.duracao_dias === null ? null : v.inteiro(corpo.duracao_dias, 'a duração', { min: 1, max: 36500 });
  if (corpo.ativo !== undefined) dados.ativo = v.booleano(corpo.ativo, 'a situação');
  return dados;
}

// POST /planos
async function criar(req, res) {
  const dados = lerCampos(req.body);
  if (!dados.nome) throw new AppError('Informe o nome');
  if (dados.preco_centavos === undefined) throw new AppError('Informe o preço');
  const plano = await db.transaction(async (trx) => {
    const [{ id }] = await trx('planos').insert(dados).returning('id');
    await historico.registrar(trx, { autorId: req.usuario.id, acao: 'plano.criar', descricao: `Criou o plano "${dados.nome}"` });
    return trx('planos').where({ id }).first();
  });
  res.status(201).json(publico(plano));
}

// PATCH /planos/:id - tambem ativa e desativa. Quem ja tem acesso pelo plano continua com ele.
async function atualizar(req, res) {
  const id = v.id(req.params.id);
  const dados = lerCampos(req.body);
  const plano = await db.transaction(async (trx) => {
    const atual = await trx('planos').where({ id }).first();
    if (!atual) throw new AppError('Plano não encontrado', 404);
    const anterior = publico(atual);
    const alterados = Object.keys(dados).filter((c) => anterior[c] !== dados[c]);
    if (alterados.length) {
      await trx('planos').where({ id }).update({ ...dados, updated_at: trx.fn.now() });
      let descricao = `Editou o plano "${atual.nome}"`;
      if (alterados.length === 1 && alterados[0] === 'ativo') descricao = `${dados.ativo ? 'Ativou' : 'Desativou'} o plano "${atual.nome}"`;
      await historico.registrar(trx, { autorId: req.usuario.id, acao: 'plano.editar', descricao });
    }
    return trx('planos').where({ id }).first();
  });
  res.json(publico(plano));
}

module.exports = { listar, criar, atualizar };
