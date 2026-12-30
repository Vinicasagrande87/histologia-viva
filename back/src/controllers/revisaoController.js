// Revisao do conteudo do atlas (administrador): corrigir textos, contornos e questoes e aprovar cada item.
// O que e salvo aqui aparece na hora para quem tem acesso.
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const atlas = require('../services/atlasService');
const historico = require('../services/historicoService');

const TABELAS = ['laminas', 'questoes', 'etapas_nefron'];

// GET /revisao - andamento de cada modulo que ja tem conteudo
async function listar(req, res) {
  const [orgaos, ...listas] = await Promise.all([
    db('orgaos').orderBy('ordem').orderBy('nome').select('id', 'slug', 'nome', 'publicado'),
    ...TABELAS.map((t) => db(t).select('orgao_id', 'revisado')),
  ]);
  const itens = listas.flat();
  res.json(
    orgaos
      .map(({ id, publicado, ...o }) => {
        const dele = itens.filter((i) => i.orgao_id === id);
        return { ...o, publicado: Boolean(publicado), total: dele.length, revisados: dele.filter((i) => i.revisado).length };
      })
      .filter((o) => o.total),
  );
}

// GET /revisao/:slug - todo o conteudo do modulo, com as respostas das questoes
async function ver(req, res) {
  const orgao = await db('orgaos').where({ slug: req.params.slug }).first('id', 'slug', 'nome', 'publicado');
  if (!orgao) throw new AppError('Módulo não encontrado', 404);
  const [laminas, questoes, etapas] = await Promise.all([
    atlas.laminasSoltas(orgao.id),
    db('questoes')
      .join('regioes', 'regioes.id', 'questoes.regiao_id')
      .where({ orgao_id: orgao.id })
      .orderBy('questoes.ordem')
      .orderBy('questoes.id')
      .select('questoes.id', 'enunciado', 'explicacao', 'regiao_id', 'regioes.lamina_id', 'revisado'),
    db('etapas_nefron').where({ orgao_id: orgao.id }).orderBy('ordem').select('id', 'chave', 'nome', 'texto', 'revisado'),
  ]);
  const comBooleano = (lista) => lista.map((i) => ({ ...i, revisado: Boolean(i.revisado) }));
  res.json({
    orgao: { slug: orgao.slug, nome: orgao.nome, publicado: Boolean(orgao.publicado) },
    laminas: comBooleano(laminas),
    questoes: comBooleano(questoes),
    etapas: comBooleano(etapas),
  });
}

function lerPontos(pontos, nome) {
  const valido = (n) => typeof n === 'number' && n >= 0 && n <= 1;
  if (!Array.isArray(pontos) || pontos.length < 3 || pontos.length > 200 || !pontos.every((p) => Array.isArray(p) && p.length === 2 && p.every(valido))) {
    throw new AppError(`Contorno inválido em "${nome}". Ele precisa ter de 3 a 200 pontos dentro da imagem.`);
  }
  return JSON.stringify(pontos.map((p) => p.map((n) => Number(n.toFixed(4)))));
}

function lerRegioes(lista) {
  if (!Array.isArray(lista) || lista.length > 60) throw new AppError('Lista de estruturas inválida');
  return lista.map((r, i) => {
    const nome = v.texto(r?.nome, 'o nome de todas as estruturas');
    return {
      id: r.id === null || r.id === undefined ? null : v.id(r.id),
      dados: { nome, descricao: v.texto(r.descricao, 'a explicação da estrutura', { obrigatorio: false, max: 2000 }), pontos: lerPontos(r.pontos, nome), ordem: i + 1 },
    };
  });
}

const registrar = (trx, req, tipo, nome, revisado) =>
  historico.registrar(trx, { autorId: req.usuario.id, acao: `conteudo.${tipo}`, descricao: `${revisado ? 'Aprovou' : 'Salvou sem aprovar'}: ${nome}` });

async function buscar(trx, tabela, id) {
  const item = await trx(tabela).where({ id }).first();
  if (!item) throw new AppError('Este item não existe mais. Recarregue a página.', 404);
  return item;
}

// PUT /revisao/laminas/:id - textos da lamina e a lista completa de estruturas
async function salvarLamina(req, res) {
  const id = v.id(req.params.id);
  const revisado = v.booleano(req.body.revisado, 'a revisão');
  const dados = {
    titulo: v.texto(req.body.titulo, 'o título'),
    descricao: v.texto(req.body.descricao, 'a descrição', { obrigatorio: false, max: 2000 }),
    coloracao: v.texto(req.body.coloracao, 'a coloração', { obrigatorio: false }),
  };
  const regioes = lerRegioes(req.body.regioes);
  await db.transaction(async (trx) => {
    await buscar(trx, 'laminas', id);
    const atuais = await trx('regioes').where({ lamina_id: id }).select('id', 'nome');
    const mantidas = regioes.filter((r) => r.id).map((r) => r.id);
    if (new Set(mantidas).size !== mantidas.length || mantidas.some((m) => !atuais.some((a) => a.id === m))) {
      throw new AppError('As estruturas desta lâmina mudaram. Recarregue a página.', 409);
    }
    // Apagar a estrutura apagaria junto a questao que a usa como resposta
    const removidas = atuais.filter((a) => !mantidas.includes(a.id));
    const usada = await trx('questoes').whereIn('regiao_id', removidas.map((r) => r.id)).first('regiao_id');
    if (usada) throw new AppError(`"${removidas.find((r) => r.id === usada.regiao_id).nome}" é a resposta de uma questão. Troque a resposta da questão antes de remover.`, 409);

    await trx('regioes').whereIn('id', removidas.map((r) => r.id)).del();
    for (const r of regioes) {
      if (r.id) await trx('regioes').where({ id: r.id }).update({ ...r.dados, updated_at: trx.fn.now() });
      else await trx('regioes').insert({ ...r.dados, lamina_id: id });
    }
    await trx('laminas').where({ id }).update({ ...dados, revisado, updated_at: trx.fn.now() });
    await registrar(trx, req, 'lamina', `lâmina "${dados.titulo}"`, revisado);
  });
  res.status(204).end();
}

// PUT /revisao/questoes/:id
async function salvarQuestao(req, res) {
  const id = v.id(req.params.id);
  const revisado = v.booleano(req.body.revisado, 'a revisão');
  const dados = {
    enunciado: v.texto(req.body.enunciado, 'o enunciado', { max: 1000 }),
    explicacao: v.texto(req.body.explicacao, 'a explicação', { obrigatorio: false, max: 2000 }),
    regiao_id: v.id(req.body.regiao_id),
  };
  await db.transaction(async (trx) => {
    const atual = await buscar(trx, 'questoes', id);
    const [antes, depois] = await Promise.all([atual.regiao_id, dados.regiao_id].map((r) => trx('regioes').where({ id: r }).first('lamina_id')));
    if (!depois || depois.lamina_id !== antes.lamina_id) throw new AppError('A resposta precisa ser uma estrutura da mesma lâmina');
    await trx('questoes').where({ id }).update({ ...dados, revisado, updated_at: trx.fn.now() });
    await registrar(trx, req, 'questao', `questão "${dados.enunciado}"`, revisado);
  });
  res.status(204).end();
}

// PUT /revisao/etapas/:id
async function salvarEtapa(req, res) {
  const id = v.id(req.params.id);
  const revisado = v.booleano(req.body.revisado, 'a revisão');
  const dados = { nome: v.texto(req.body.nome, 'o nome'), texto: v.texto(req.body.texto, 'o texto', { max: 2000 }) };
  await db.transaction(async (trx) => {
    await buscar(trx, 'etapas_nefron', id);
    await trx('etapas_nefron').where({ id }).update({ ...dados, revisado, updated_at: trx.fn.now() });
    await registrar(trx, req, 'etapa', `etapa do néfron "${dados.nome}"`, revisado);
  });
  res.status(204).end();
}

module.exports = { listar, ver, salvarLamina, salvarQuestao, salvarEtapa };
