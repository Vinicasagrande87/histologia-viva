// Atlas de EXEMPLO: so mexe nas tabelas do atlas (usuarios, planos e acessos ficam como estao).
// Para rodar sozinho: npm run seed:atlas
const { LARGURA, ALTURA, desenhar, relativos } = require('../scripts/imagensExemplo');

const AGUARDANDO = 'Texto de exemplo. O conteúdo definitivo será fornecido pelo Dr. Bruno S. Adami.';

const ORGAOS = [
  ['rim', 'Rim'], ['figado', 'Fígado'], ['estomago', 'Estômago'], ['intestino-delgado', 'Intestino delgado'],
  ['intestino-grosso', 'Intestino grosso'], ['pancreas', 'Pâncreas'], ['vesicula-vias-biliares', 'Vesícula e vias biliares'],
  ['esofago', 'Esôfago'], ['glandulas-salivares', 'Glândulas salivares'], ['cavidade-oral-lingua', 'Cavidade oral e língua'],
  ['tecidos-dentarios', 'Tecidos dentários'], ['vias-aereas-pulmao', 'Vias aéreas e pulmão'], ['coracao-vasos', 'Coração e vasos'],
  ['sangue-medula-linfoides', 'Sangue, medula óssea e órgãos linfoides'],
  ['sistema-nervoso', 'Sistema nervoso'], ['tecidos-basicos', 'Tecidos básicos'],
];

const ETAPAS = [
  ['corpusculo', 'Corpúsculo'], ['proximal', 'Túbulo proximal'], ['descendente', 'Ramo fino descendente'],
  ['ascendente', 'Ramo espesso ascendente'], ['distal', 'Túbulo distal'], ['coletor', 'Ducto coletor'],
];

const LAMINAS = [
  [['Círculo', 330, 320, 170], ['Triângulo', 830, 330, 180], ['Hexágono', 1290, 560, 200], ['Estrela', 600, 720, 160]],
  [['Quadrado', 360, 640, 190], ['Estrela', 780, 300, 190], ['Círculo', 1260, 330, 150], ['Triângulo', 1050, 720, 170]],
  [['Hexágono', 420, 380, 220], ['Quadrado', 1180, 300, 170], ['Estrela', 1260, 700, 160], ['Círculo', 800, 700, 130]],
];

exports.seed = async (knex) => {
  if (process.env.NODE_ENV === 'production') throw new Error('O seed de exemplo nao pode rodar em producao');
  for (const tabela of ['etapas_nefron', 'questoes', 'regioes', 'laminas', 'fontes', 'orgaos']) await knex(tabela).del();

  const inserir = async (tabela, dados) => (await knex(tabela).insert(dados).returning('id'))[0].id;

  let rim;
  for (const [i, [slug, nome]] of ORGAOS.entries()) {
    const id = await inserir('orgaos', { slug, nome, ordem: i + 1, publicado: slug === 'rim' });
    if (slug === 'rim') rim = id;
  }
  const fonte = await inserir('fontes', {
    titulo: 'Figura geométrica gerada para testes',
    autor: 'Equipe do projeto Histologia Viva',
    licenca: 'Uso interno, somente para testes',
  });

  const criarLamina = async (dados, lista, desenho) => {
    const figuras = lista.map(([forma, x, y, raio]) => ({ forma, x, y, raio }));
    desenhar(dados.arquivo, { titulo: dados.titulo, figuras, ...desenho });
    const id = await inserir('laminas', { orgao_id: rim, fonte_id: fonte, descricao: AGUARDANDO, coloracao: 'Não se aplica (exemplo)', resolucao: `${LARGURA} x ${ALTURA} pixels`, largura: LARGURA, altura: ALTURA, ...dados });
    const regioes = [];
    for (const [i, f] of figuras.entries()) {
      regioes.push({ nome: f.forma, id: await inserir('regioes', { lamina_id: id, nome: f.forma, descricao: AGUARDANDO, pontos: JSON.stringify(relativos(f)), ordem: i + 1 }) });
    }
    return { id, regioes };
  };

  // 3 laminas, com 3 questoes cada = 9
  let ordem = 0;
  for (const [i, lista] of LAMINAS.entries()) {
    const { regioes } = await criarLamina({ titulo: `Lâmina de exemplo ${i + 1}`, arquivo: `exemplo/lamina-${i + 1}.svg`, ordem: i + 1 }, lista);
    for (const r of regioes.slice(0, 3)) {
      ordem += 1;
      await inserir('questoes', { orgao_id: rim, regiao_id: r.id, ordem, enunciado: `Selecione na imagem: ${r.nome.toLowerCase()}.`, explicacao: AGUARDANDO });
    }
  }

  // 6 preparacoes de ultraestrutura, cada uma com a versao alterada para comparar
  const nomes = ['Círculo', 'Triângulo', 'Quadrado', 'Hexágono', 'Estrela'];
  for (let i = 0; i < 6; i += 1) {
    const lista = (raio) => [[nomes[i % 5], 480, 440, raio], [nomes[(i + 2) % 5], 1120, 480, raio + 30]];
    const base = { grupo: 'ultraestrutura', ordem: i + 1 };
    const normal = await criarLamina({ ...base, titulo: `Preparação de exemplo ${i + 1}`, arquivo: `exemplo/ultra-${i + 1}.svg` }, lista(240), { cinza: true });
    await criarLamina({ ...base, titulo: `Preparação de exemplo ${i + 1}, alterada`, arquivo: `exemplo/ultra-${i + 1}-alterada.svg`, alterada_de: normal.id }, lista(170), { cinza: true, tracejado: true });
  }

  for (const [i, [chave, nome]] of ETAPAS.entries()) await inserir('etapas_nefron', { orgao_id: rim, chave, nome, texto: AGUARDANDO, ordem: i + 1 });
};
