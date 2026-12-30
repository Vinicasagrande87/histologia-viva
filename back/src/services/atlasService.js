// Leitura do conteudo do atlas. So orgaos publicados.
const db = require('../db');

const lerPontos = ({ pontos, ...resto }) => ({ ...resto, pontos: JSON.parse(pontos) });

const orgaoPublicado = (slug) => db('orgaos').where({ slug, publicado: true }).first('id', 'slug', 'nome');

const contarQuestoes = async (orgaoId) => Number((await db('questoes').where({ orgao_id: orgaoId }).count({ total: '*' }).first()).total);

const etapasNefron = (orgaoId) => db('etapas_nefron').where({ orgao_id: orgaoId }).orderBy('ordem').select('chave', 'nome', 'texto');

// Todas as laminas do orgao com contornos e fonte, inclusive as versoes alteradas
async function laminasSoltas(orgaoId) {
  const linhas = await db('laminas')
    .join('fontes', 'fontes.id', 'laminas.fonte_id')
    .where({ orgao_id: orgaoId })
    .orderBy('laminas.ordem')
    .orderBy('laminas.id')
    .select(
      'laminas.id', 'grupo', 'alterada_de', 'laminas.titulo', 'laminas.descricao', 'coloracao', 'resolucao', 'largura', 'altura', 'modificacoes', 'revisado',
      'fontes.titulo as fonte_titulo', 'fontes.autor', 'fontes.licenca', 'fontes.licenca_url', 'fontes.doi', 'fontes.url',
    );
  const regioes = await db('regioes')
    .whereIn('lamina_id', linhas.map((l) => l.id))
    .orderBy('ordem')
    .orderBy('id')
    .select('id', 'lamina_id', 'nome', 'descricao', 'pontos');

  return linhas.map(({ fonte_titulo, autor, licenca, licenca_url, doi, url, ...l }) => ({
    ...l,
    fonte: { titulo: fonte_titulo, autor, licenca, licenca_url, doi, url },
    regioes: regioes.filter((r) => r.lamina_id === l.id).map(({ lamina_id, ...r }) => lerPontos(r)),
  }));
}

// O que o aluno ve: a versao alterada (quando existe) vai dentro da normal
async function laminas(orgaoId) {
  const montadas = await laminasSoltas(orgaoId);
  const limpar = ({ alterada_de, revisado, ...l }) => l;
  return montadas
    .filter((l) => !l.alterada_de)
    .map((l) => {
      const alterada = montadas.find((a) => a.alterada_de === l.id);
      return { ...limpar(l), alterada: alterada ? limpar(alterada) : null };
    });
}

// Questoes sem os nomes das estruturas, para a resposta nao ir junto para o navegador
async function questoes(orgaoId) {
  const linhas = await db('questoes')
    .join('regioes', 'regioes.id', 'questoes.regiao_id')
    .join('laminas', 'laminas.id', 'regioes.lamina_id')
    .where('questoes.orgao_id', orgaoId)
    .orderBy('questoes.ordem')
    .orderBy('questoes.id')
    .select('questoes.id', 'enunciado', 'laminas.id as lamina_id', 'largura', 'altura');
  const contornos = await db('regioes').whereIn('lamina_id', linhas.map((q) => q.lamina_id)).orderBy('id').select('id', 'lamina_id', 'pontos');
  return linhas.map(({ lamina_id, largura, altura, ...q }) => ({
    ...q,
    lamina: { id: lamina_id, largura, altura },
    regioes: contornos.filter((r) => r.lamina_id === lamina_id).map(({ lamina_id: _, ...r }) => lerPontos(r)),
  }));
}

const daPublicada = (consulta) => consulta.join('orgaos', 'orgaos.id', 'orgao_id').where('orgaos.publicado', true);

// O administrador tambem abre imagens de modulos ainda em preparacao, para revisar
const arquivoDaLamina = (id, ehAdmin) => {
  const consulta = db('laminas').where('laminas.id', id);
  return (ehAdmin ? consulta : daPublicada(consulta)).first('laminas.arquivo');
};

const questaoComResposta = (id) =>
  daPublicada(db('questoes').where('questoes.id', id))
    .join('regioes', 'regioes.id', 'questoes.regiao_id')
    .first('questoes.explicacao', 'regioes.id as regiao_id', 'regioes.lamina_id', 'regioes.nome');

const regiaoDaLamina = (id, laminaId) => db('regioes').where({ id, lamina_id: laminaId }).first('id');

// Verdadeiro enquanto houver algo no modulo que o Dr. Bruno ainda nao aprovou
async function emRevisao(orgaoId) {
  const pendentes = await Promise.all(['laminas', 'questoes', 'etapas_nefron'].map((t) => db(t).where({ orgao_id: orgaoId, revisado: false }).first('id')));
  return pendentes.some(Boolean);
}

module.exports = { orgaoPublicado, emRevisao, contarQuestoes, etapasNefron, laminasSoltas, laminas, questoes, arquivoDaLamina, questaoComResposta, regiaoDaLamina };
