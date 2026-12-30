// Atlas: todas as rotas exigem acesso vigente (ver atlas.routes.js)
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const { PASTA_CONTEUDO } = require('../utils/conteudo');
const atlas = require('../services/atlasService');

async function buscarOrgao(slug) {
  const orgao = await atlas.orgaoPublicado(slug);
  if (!orgao) throw new AppError('Módulo não encontrado ou ainda em preparação', 404);
  return orgao;
}

// GET /atlas - lista dos modulos
async function listar(req, res) {
  const orgaos = await db('orgaos').orderBy('ordem').orderBy('nome').select('slug', 'nome', 'publicado');
  res.json({ orgaos: orgaos.map((o) => ({ ...o, publicado: Boolean(o.publicado) })) });
}

// GET /atlas/:slug - tudo que o modulo mostra, menos as questoes
async function ver(req, res) {
  const { id, ...orgao } = await buscarOrgao(req.params.slug);
  const [laminas, etapas_nefron, total_questoes, em_revisao] = await Promise.all([atlas.laminas(id), atlas.etapasNefron(id), atlas.contarQuestoes(id), atlas.emRevisao(id)]);
  res.json({ orgao, laminas, etapas_nefron, total_questoes, em_revisao });
}

// GET /atlas/laminas/:id/imagem
async function imagem(req, res, next) {
  const lamina = await atlas.arquivoDaLamina(v.id(req.params.id), req.usuario.papel === 'administrador');
  if (!lamina) throw new AppError('Imagem não encontrada', 404);
  // "root" impede que o nome gravado no banco saia da pasta de conteudo
  res.sendFile(lamina.arquivo, { root: PASTA_CONTEUDO, cacheControl: false }, (erro) => {
    if (!erro || res.headersSent) return;
    console.error(`Imagem ausente: ${lamina.arquivo}`);
    next(new AppError('Imagem não encontrada', 404));
  });
}

// GET /atlas/:slug/questoes
async function questoes(req, res) {
  res.json(await atlas.questoes((await buscarOrgao(req.params.slug)).id));
}

// POST /atlas/questoes/:id/resposta - a correcao e feita aqui; nada fica gravado
async function responder(req, res) {
  const questao = await atlas.questaoComResposta(v.id(req.params.id));
  if (!questao) throw new AppError('Questão não encontrada', 404);
  const escolhida = await atlas.regiaoDaLamina(v.id(req.body.regiao_id), questao.lamina_id);
  if (!escolhida) throw new AppError('Escolha uma das estruturas da imagem');
  res.json({ certa: escolhida.id === questao.regiao_id, regiao_certa_id: questao.regiao_id, nome: questao.nome, explicacao: questao.explicacao });
}

module.exports = { listar, ver, imagem, questoes, responder };
