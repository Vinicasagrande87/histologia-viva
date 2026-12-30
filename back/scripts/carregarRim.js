// Carrega o conteudo aberto do rim (acervo-aberto/rim). Troca so o rim: usuarios, planos, acessos e
// outros orgaos ficam como estao. Uso: npm run conteudo:rim
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const { PASTA_CONTEUDO } = require('../src/utils/conteudo');
const { LAMINAS, QUESTOES, ETAPAS } = require('../acervo-aberto/rim/conteudo');

const ORIGEM = path.join(__dirname, '../acervo-aberto/rim');

// Largura e altura gravadas no proprio JPEG
function tamanhoJpeg(arquivo) {
  const b = fs.readFileSync(arquivo);
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i] !== 0xff) break;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) return { altura: b.readUInt16BE(i + 5), largura: b.readUInt16BE(i + 7) };
  }
  throw new Error(`JPEG não reconhecido: ${arquivo}`);
}

const relativos = (pontos, [w, h]) => JSON.stringify(pontos.map(([x, y]) => [Number((x / w).toFixed(4)), Number((y / h).toFixed(4))]));

async function carregar() {
  // Na demonstracao para o Dr. Bruno, PERMITIR_EM_REVISAO=1 libera; a tela mostra o aviso de revisao
  if (process.env.NODE_ENV === 'production' && process.env.PERMITIR_EM_REVISAO !== '1') throw new Error('Conteúdo ainda sem revisão: não pode ir para produção');
  await db.transaction(async (trx) => {
    const inserir = async (tabela, dados) => (await trx(tabela).insert(dados).returning('id'))[0].id;
    const rim = await trx('orgaos').where({ slug: 'rim' }).first('id');
    if (!rim) throw new Error('Órgão "rim" não encontrado. Rode antes: npm run seed:atlas');
    const orgao_id = rim.id;

    for (const tabela of ['laminas', 'questoes', 'etapas_nefron']) {
      if (await trx(tabela).where({ orgao_id, revisado: true }).first('id')) throw new Error('O rim já tem conteúdo revisado. Nada foi alterado.');
    }
    // Correcoes feitas na tela de revisao, mesmo ainda sem aprovar, tambem nao podem ser perdidas
    if (await trx('historico').where('acao', 'like', 'conteudo.%').first('id')) throw new Error('O conteúdo já foi corrigido na tela de revisão. Nada foi alterado.');
    for (const tabela of ['questoes', 'etapas_nefron', 'laminas']) await trx(tabela).where({ orgao_id }).del();
    await trx('fontes').whereNotIn('id', trx('laminas').select('fonte_id')).del();

    fs.mkdirSync(path.join(PASTA_CONTEUDO, 'rim'), { recursive: true });
    const regioes = {}; // "lamina.regiao" -> id
    const criarLamina = async ({ chave, base, fonte, regioes: lista, alterada, arquivo, ...dados }, extra) => {
      fs.copyFileSync(path.join(ORIGEM, arquivo), path.join(PASTA_CONTEUDO, 'rim', arquivo));
      const { original, modificacoes, ...dadosFonte } = fonte;
      const id = await inserir('laminas', {
        ...dados, ...extra, ...tamanhoJpeg(path.join(ORIGEM, arquivo)), orgao_id, modificacoes,
        arquivo: `rim/${arquivo}`, resolucao: `${original} pixels no arquivo da fonte`, fonte_id: await inserir('fontes', dadosFonte),
      });
      for (const [i, [nomeCurto, nome, descricao, pontos]] of lista.entries()) {
        regioes[`${chave}.${nomeCurto}`] = await inserir('regioes', { lamina_id: id, nome, descricao, pontos: relativos(pontos, base), ordem: i + 1 });
      }
      return id;
    };

    for (const [i, lamina] of LAMINAS.entries()) {
      const extra = { grupo: lamina.grupo || 'lamina', ordem: i + 1 };
      const id = await criarLamina(lamina, extra);
      if (lamina.alterada) await criarLamina(lamina.alterada, { ...extra, alterada_de: id });
    }
    for (const [i, [lamina, regiao, enunciado, explicacao]] of QUESTOES.entries()) {
      await inserir('questoes', { orgao_id, regiao_id: regioes[`${lamina}.${regiao}`], enunciado, explicacao, ordem: i + 1 });
    }
    for (const [i, [chave, nome, texto]] of ETAPAS.entries()) await inserir('etapas_nefron', { orgao_id, chave, nome, texto, ordem: i + 1 });
  });
}

if (require.main === module) {
  carregar()
    .then(() => console.log('Conteúdo do rim carregado (aguardando revisão)'))
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => db.destroy());
}

module.exports = { carregar };
