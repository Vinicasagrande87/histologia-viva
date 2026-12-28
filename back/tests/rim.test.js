// Conteudo real do rim, vindo de acervos abertos
const { db, criarUsuario, criarPlano, entrar, iniciar } = require('./setup');
const { hoje } = require('../src/utils/dataHora');
const { carregar } = require('../scripts/carregarRim');

iniciar();

let s;
beforeEach(async () => {
  await db('orgaos').insert({ slug: 'rim', nome: 'Rim', publicado: true });
  await carregar();
  const pessoa = await criarUsuario();
  const plano = await criarPlano();
  await db('acessos').insert({ usuario_id: pessoa.id, plano_id: plano.id, inicio: hoje(), fim: null });
  s = await entrar(pessoa);
});

it('toda imagem abre e tem autor, licenca, endereco da fonte e contornos dentro dela', async () => {
  const { laminas, etapas_nefron, total_questoes } = (await s.get('/atlas/rim')).body;
  expect([laminas.length, laminas.filter((l) => l.grupo === 'ultraestrutura').length, etapas_nefron.length, total_questoes]).toEqual([10, 6, 6, 9]);
  const todas = laminas.flatMap((l) => (l.alterada ? [l, l.alterada] : [l]));
  expect(todas).toHaveLength(11);
  for (const l of todas) {
    const img = await s.get(`/atlas/laminas/${l.id}/imagem`);
    expect([l.titulo, img.status, img.headers['content-type']]).toEqual([l.titulo, 200, 'image/jpeg']);
    expect(l.fonte).toMatchObject({ autor: expect.any(String), licenca: expect.stringMatching(/^CC BY|^Domínio público$/), url: expect.stringMatching(/^https:/) });
    expect([l.coloracao, l.resolucao].every(Boolean)).toBe(true);
    expect(l.regioes.length).toBeGreaterThan(0);
    expect(l.regioes.flatMap((r) => r.pontos).flat().every((n) => n >= 0 && n <= 1)).toBe(true);
  }
});

it('fica em revisao ate tudo ser aprovado, e depois nao pode ser sobrescrito', async () => {
  const emRevisao = async () => (await s.get('/atlas/rim')).body.em_revisao;
  expect(await emRevisao()).toBe(true);
  for (const t of ['laminas', 'questoes']) await db(t).update({ revisado: true });
  expect(await emRevisao()).toBe(true);
  await db('etapas_nefron').update({ revisado: true });
  expect(await emRevisao()).toBe(false);
  await expect(carregar()).rejects.toThrow('já tem conteúdo revisado');
  expect(await db('questoes')).toHaveLength(9);
});

it('carregar de novo nao duplica nem mexe em outro orgao', async () => {
  const [{ id }] = await db('orgaos').insert({ slug: 'figado', nome: 'Fígado' }).returning('id');
  const [fonte] = await db('fontes').insert({ titulo: 'x', autor: 'y', licenca: 'z' }).returning('id');
  await db('laminas').insert({ orgao_id: id, fonte_id: fonte.id, titulo: 'Outra', arquivo: 'x.svg', largura: 1, altura: 1 });
  await carregar();
  expect([await db('laminas'), await db('fontes'), await db('questoes')].map((t) => t.length)).toEqual([12, 12, 9]);
});
