// Administracao de participantes: pre-cadastro, autorizacao de planos e liberacao de acesso
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const { hoje, somarDias, paraBr } = require('../utils/dataHora');
const convites = require('../services/conviteService');
const acessos = require('../services/acessoService');
const usuarios = require('../services/usuarioService');
const historico = require('../services/historicoService');

const POR_PAGINA = 30;
const PAPEIS = ['participante', 'editor', 'administrador'];

async function buscar(valorId) {
  const usuario = await db('usuarios').where({ id: v.id(valorId) }).whereNull('excluido_em').first();
  if (!usuario) throw new AppError('Participante não encontrado', 404);
  return usuario;
}

async function buscarPlanoAtivo(conexao, valorId) {
  const plano = await conexao('planos').where({ id: v.id(valorId) }).first();
  if (!plano) throw new AppError('Plano não encontrado', 404);
  if (!plano.ativo) throw new AppError('Este plano está desativado');
  return plano;
}

async function inserirAutorizacao(trx, usuarioId, plano, autorId) {
  const existe = await trx('autorizacoes_plano').where({ usuario_id: usuarioId, plano_id: plano.id }).whereNull('revogado_em').first();
  if (existe) throw new AppError('Este plano já está autorizado para a pessoa', 409);
  await trx('autorizacoes_plano').insert({ usuario_id: usuarioId, plano_id: plano.id, autorizado_por: autorId });
  await historico.registrar(trx, { autorId, usuarioId, acao: 'plano.autorizar', descricao: `Autorizou contratar o plano "${plano.nome}"` });
}

// Cria a conta sem senha e o convite para a pessoa criar a dela
async function precadastrar(trx, corpo, autorId, plano) {
  const usuario = await usuarios.criar(trx, {
    nome: v.texto(corpo?.nome, 'o nome'),
    email: v.email(corpo?.email),
    instituicao: v.texto(corpo?.instituicao, 'a instituição', { obrigatorio: false }),
  });
  await historico.registrar(trx, { autorId, usuarioId: usuario.id, acao: 'participante.precadastrar', descricao: 'Fez o pré-cadastro' });
  if (plano) await inserirAutorizacao(trx, usuario.id, plano, autorId);
  return { usuario: usuarios.dadosPublicos(usuario), convite: await convites.criar(trx, usuario.id) };
}

// GET /participantes?busca=&acesso=com|sem&pagina=
async function listar(req, res) {
  const pagina = v.pagina(req.query.pagina);
  const comAcesso = () => acessos.filtrarVigentes(db('acessos').select(db.raw('1')).whereRaw('acessos.usuario_id = usuarios.id'));
  const consulta = db('usuarios').whereNull('excluido_em');

  const busca = String(req.query.busca || '').trim().toLowerCase().slice(0, 200);
  if (busca) {
    const trecho = `%${busca.replace(/[\\%_]/g, '\\$&')}%`;
    consulta.where((q) => {
      for (const coluna of ['nome', 'email', 'instituicao']) q.orWhereRaw(`lower(${coluna}) like ? escape '\\'`, [trecho]);
    });
  }
  if (req.query.acesso === 'com') consulta.whereExists(comAcesso());
  if (req.query.acesso === 'sem') consulta.whereNotExists(comAcesso());

  const { total } = await consulta.clone().count({ total: '*' }).first();
  const linhas = await consulta.orderBy('nome').orderBy('id').limit(POR_PAGINA).offset((pagina - 1) * POR_PAGINA);
  const vigentes = await acessos.filtrarVigentes(db('acessos').whereIn('usuario_id', linhas.map((u) => u.id))).select('usuario_id');
  const ids = new Set(vigentes.map((a) => a.usuario_id));
  res.json({
    itens: linhas.map((u) => ({ ...usuarios.dadosPublicos(u), acesso_vigente: ids.has(u.id) })),
    total: Number(total),
    paginas: Math.max(Math.ceil(Number(total) / POR_PAGINA), 1),
  });
}

// GET /participantes/:id
async function ver(req, res) {
  const usuario = await buscar(req.params.id);
  const [listaAcessos, autorizacoes, pedidos] = await Promise.all([
    acessos.listarAcessos(usuario.id),
    acessos.listarAutorizacoes(usuario.id),
    acessos.listarPedidos(usuario.id),
  ]);
  res.json({ usuario: usuarios.dadosPublicos(usuario), acessos: listaAcessos, autorizacoes, pedidos });
}

// POST /participantes - pre-cadastro individual (plano_id opcional ja autoriza o plano)
async function criar(req, res) {
  const resultado = await db.transaction(async (trx) => {
    const plano = req.body.plano_id ? await buscarPlanoAtivo(trx, req.body.plano_id) : null;
    return precadastrar(trx, req.body, req.usuario.id, plano);
  });
  res.status(201).json(resultado);
}

// POST /participantes/lote - varios de uma vez. Cada linha vale por si: um erro nao desfaz as outras.
async function criarLote(req, res) {
  const { pessoas } = req.body;
  if (!Array.isArray(pessoas) || !pessoas.length) throw new AppError('Informe ao menos uma pessoa');
  if (pessoas.length > 200) throw new AppError('Envie no máximo 200 pessoas por vez');
  const plano = req.body.plano_id ? await buscarPlanoAtivo(db, req.body.plano_id) : null;

  const resultados = [];
  for (const pessoa of pessoas) {
    try {
      resultados.push(await db.transaction((trx) => precadastrar(trx, pessoa, req.usuario.id, plano)));
    } catch (erro) {
      if (!(erro instanceof AppError)) throw erro;
      resultados.push({ email: String(pessoa?.email ?? '').slice(0, 200), erro: erro.message });
    }
  }
  res.status(201).json({ resultados });
}

// PATCH /participantes/:id - dados, papel e situacao
async function atualizar(req, res) {
  const usuario = await buscar(req.params.id);
  const { body } = req;
  const mudancas = {};
  if (body.nome !== undefined) mudancas.nome = v.texto(body.nome, 'o nome');
  if (body.email !== undefined) mudancas.email = v.email(body.email);
  if (body.instituicao !== undefined) mudancas.instituicao = v.texto(body.instituicao, 'a instituição', { obrigatorio: false });
  if (body.papel !== undefined) mudancas.papel = v.opcao(body.papel, 'o papel', PAPEIS);
  if (body.ativo !== undefined) mudancas.ativo = v.booleano(body.ativo, 'a situação');

  const alterados = Object.keys(mudancas).filter((c) => (c === 'ativo' ? Boolean(usuario.ativo) : usuario[c]) !== mudancas[c]);
  if (alterados.length) {
    const partes = [];
    if (alterados.some((c) => ['nome', 'email', 'instituicao'].includes(c))) partes.push('Editou os dados cadastrais');
    if (alterados.includes('papel')) partes.push(`Mudou o papel de ${usuario.papel} para ${mudancas.papel}`);
    if (alterados.includes('ativo')) partes.push(mudancas.ativo ? 'Reativou a conta' : 'Desativou a conta');
    await db.transaction(async (trx) => {
      if ((mudancas.papel ?? 'administrador') !== 'administrador' || mudancas.ativo === false) await usuarios.garantirOutroAdmin(trx, usuario);
      await trx('usuarios').where({ id: usuario.id }).update({ ...mudancas, updated_at: trx.fn.now() }).catch(usuarios.tratarEmailRepetido);
      await historico.registrar(trx, { autorId: req.usuario.id, usuarioId: usuario.id, acao: 'participante.editar', descricao: partes.join('. ') });
    });
  }
  res.json({ usuario: usuarios.dadosPublicos(await buscar(usuario.id)) });
}

// DELETE /participantes/:id - apaga os dados pessoais (LGPD)
async function excluir(req, res) {
  await usuarios.excluir(await buscar(req.params.id), req.usuario.id);
  res.status(204).end();
}

// POST /participantes/:id/convite - novo link para criar ou redefinir a senha
async function gerarConvite(req, res) {
  const usuario = await buscar(req.params.id);
  if (!usuario.ativo) throw new AppError('Reative a conta antes de gerar o convite');
  const convite = await db.transaction(async (trx) => {
    await historico.registrar(trx, { autorId: req.usuario.id, usuarioId: usuario.id, acao: 'participante.convite', descricao: 'Gerou um link de convite' });
    return convites.criar(trx, usuario.id);
  });
  res.status(201).json({ convite });
}

// POST /participantes/:id/autorizacoes - permite contratar o plano (nao da acesso)
async function autorizar(req, res) {
  const usuario = await buscar(req.params.id);
  await db.transaction(async (trx) => inserirAutorizacao(trx, usuario.id, await buscarPlanoAtivo(trx, req.body.plano_id), req.usuario.id));
  res.status(201).json({ ok: true });
}

// DELETE /participantes/:id/autorizacoes/:autorizacaoId
async function revogarAutorizacao(req, res) {
  const usuario = await buscar(req.params.id);
  await db.transaction(async (trx) => {
    const filtro = { id: v.id(req.params.autorizacaoId), usuario_id: usuario.id };
    const autorizacao = await trx('autorizacoes_plano').where(filtro).whereNull('revogado_em').first();
    if (!autorizacao) throw new AppError('Autorização não encontrada', 404);
    const plano = await trx('planos').where({ id: autorizacao.plano_id }).first();
    await trx('autorizacoes_plano').where(filtro).update({ revogado_em: new Date(), updated_at: trx.fn.now() });
    await historico.registrar(trx, { autorId: req.usuario.id, usuarioId: usuario.id, acao: 'plano.desautorizar', descricao: `Retirou a autorização do plano "${plano.nome}"` });
  });
  res.status(204).end();
}

const prazo = (fim) => (fim ? `até ${paraBr(fim)}` : 'sem prazo');

// POST /participantes/:id/acessos - libera o atlas.
// Sem "fim" no corpo, usa a duracao do plano; "fim": null libera sem prazo.
async function liberar(req, res) {
  const usuario = await buscar(req.params.id);
  await db.transaction(async (trx) => {
    const plano = await buscarPlanoAtivo(trx, req.body.plano_id);
    const inicio = req.body.inicio ? v.data(req.body.inicio, 'início') : hoje();
    let fim = null;
    if (req.body.fim) fim = v.data(req.body.fim, 'fim');
    else if (req.body.fim === undefined && plano.duracao_dias) fim = somarDias(inicio, plano.duracao_dias - 1); // o ultimo dia conta
    if (fim && fim < inicio) throw new AppError('O fim não pode ser antes do início');
    if (fim && fim < hoje()) throw new AppError('O fim não pode estar no passado');

    const jaTem = await acessos.filtrarVigentes(trx('acessos').where({ usuario_id: usuario.id, plano_id: plano.id })).first();
    if (jaTem) throw new AppError('A pessoa já tem acesso vigente por este plano. Altere o prazo do acesso existente.', 409);
    await trx('acessos').insert({ usuario_id: usuario.id, plano_id: plano.id, inicio, fim, liberado_por: req.usuario.id });
    await historico.registrar(trx, {
      autorId: req.usuario.id,
      usuarioId: usuario.id,
      acao: 'acesso.liberar',
      descricao: `Liberou o acesso pelo plano "${plano.nome}" a partir de ${paraBr(inicio)}, ${prazo(fim)}`,
    });
  });
  res.status(201).json({ ok: true });
}

async function buscarAcesso(trx, req, usuario) {
  const acesso = await trx('acessos').where({ id: v.id(req.params.acessoId), usuario_id: usuario.id }).whereNull('revogado_em').first();
  if (!acesso) throw new AppError('Acesso não encontrado', 404);
  return { ...acesso, plano: await trx('planos').where({ id: acesso.plano_id }).first() };
}

// PATCH /participantes/:id/acessos/:acessoId - prorroga ou encurta ("fim": null = sem prazo)
async function mudarPrazo(req, res) {
  const usuario = await buscar(req.params.id);
  const fim = req.body.fim === null ? null : v.data(req.body.fim, 'fim');
  await db.transaction(async (trx) => {
    const acesso = await buscarAcesso(trx, req, usuario);
    if (fim && fim < acesso.inicio) throw new AppError('O fim não pode ser antes do início');
    await trx('acessos').where({ id: acesso.id }).update({ fim, updated_at: trx.fn.now() });
    await historico.registrar(trx, {
      autorId: req.usuario.id,
      usuarioId: usuario.id,
      acao: 'acesso.prazo',
      descricao: `Mudou o prazo do plano "${acesso.plano.nome}": era ${prazo(acesso.fim)}, agora ${prazo(fim)}`,
    });
  });
  res.json({ ok: true });
}

// DELETE /participantes/:id/acessos/:acessoId - corta o acesso na hora
async function revogarAcesso(req, res) {
  const usuario = await buscar(req.params.id);
  await db.transaction(async (trx) => {
    const acesso = await buscarAcesso(trx, req, usuario);
    await trx('acessos').where({ id: acesso.id }).update({ revogado_em: new Date(), updated_at: trx.fn.now() });
    await historico.registrar(trx, { autorId: req.usuario.id, usuarioId: usuario.id, acao: 'acesso.revogar', descricao: `Revogou o acesso pelo plano "${acesso.plano.nome}"` });
  });
  res.status(204).end();
}

module.exports = {
  listar, ver, criar, criarLote, atualizar, excluir, gerarConvite,
  autorizar, revogarAutorizacao, liberar, mudarPrazo, revogarAcesso,
};
