const { db, criarUsuario, entrar, iniciar } = require('./setup');
const { carregar } = require('../scripts/carregarRim');

iniciar();

let adm;
let modulo;
beforeEach(async () => {
  await db('orgaos').insert([{ slug: 'rim', nome: 'Rim', publicado: true }, { slug: 'figado', nome: 'Fígado', publicado: false }]);
  await carregar();
  adm = await entrar(await criarUsuario({ papel: 'administrador' }));
  modulo = (await adm.get('/revisao/rim')).body;
});

const recarregar = async () => (await adm.get('/revisao/rim')).body;
const corpo = (l, mudar = {}) => ({ titulo: l.titulo, descricao: l.descricao, coloracao: l.coloracao, regioes: l.regioes, revisado: false, ...mudar });

it('mostra o andamento so de quem tem conteudo, e tudo do modulo', async () => {
  expect((await adm.get('/revisao')).body).toEqual([{ slug: 'rim', nome: 'Rim', publicado: true, total: 26, revisados: 0 }]);
  expect([modulo.laminas.length, modulo.questoes.length, modulo.etapas.length]).toEqual([11, 9, 6]);
  expect((await adm.get('/revisao/nada')).status).toBe(404);
});

it('salva textos, move, cria e remove estruturas, e so aprova quando pedido', async () => {
  const l = modulo.laminas.find((x) => x.regioes.length === 2 && x.grupo === 'ultraestrutura');
  const pontos = [[0, 0], [1, 0], [0.123456, 1]];
  const [primeira] = l.regioes;
  const novas = [{ ...primeira, nome: 'Corrigida', pontos }, { id: null, nome: 'Nova', descricao: '', pontos }];
  expect((await adm.put(`/revisao/laminas/${l.id}`, corpo(l, { titulo: 'Outro título', regioes: novas }))).status).toBe(204);
  let salva = (await recarregar()).laminas.find((x) => x.id === l.id);
  expect(salva).toMatchObject({ titulo: 'Outro título', revisado: false });
  expect(salva.regioes.map((r) => [r.nome, r.pontos[2]])).toEqual([['Corrigida', [0.1235, 1]], ['Nova', [0.1235, 1]]]);
  expect(salva.regioes[0].id).toBe(primeira.id);

  await adm.put(`/revisao/laminas/${l.id}`, corpo(salva, { revisado: true }));
  salva = (await recarregar()).laminas.find((x) => x.id === l.id);
  expect(salva.revisado).toBe(true);
  expect((await adm.get('/revisao')).body[0].revisados).toBe(1);
  const itens = (await adm.get('/historico?acao=conteudo')).body.itens;
  expect(itens.map((h) => h.descricao)).toEqual(['Aprovou: lâmina "Outro título"', 'Salvou sem aprovar: lâmina "Outro título"']);
});

it('nao deixa remover estrutura que e resposta, nem usar estrutura de outra lamina', async () => {
  const q = modulo.questoes[0];
  const l = modulo.laminas.find((x) => x.id === q.lamina_id);
  const r = await adm.put(`/revisao/laminas/${l.id}`, corpo(l, { regioes: l.regioes.filter((x) => x.id !== q.regiao_id) }));
  expect([r.status, r.body.erro]).toEqual([409, expect.stringContaining('é a resposta de uma questão')]);
  const outra = modulo.laminas.find((x) => x.id !== l.id).regioes[0];
  expect((await adm.put(`/revisao/laminas/${l.id}`, corpo(l, { regioes: [...l.regioes, outra] }))).status).toBe(409);
  expect((await adm.put(`/revisao/questoes/${q.id}`, { ...q, regiao_id: outra.id, revisado: true })).status).toBe(400);
  expect(await recarregar()).toEqual(modulo);
});

it('recusa contorno invalido', async () => {
  const l = modulo.laminas[0];
  for (const pontos of [[[0, 0], [1, 1]], [[0, 0], [1, 1], [2, 0]], [[0, 0], [1, 1], ['0', 0]], [[0, 0], [1, 1], [null, 0]], 'x', undefined]) {
    expect((await adm.put(`/revisao/laminas/${l.id}`, corpo(l, { regioes: [{ id: null, nome: 'X', pontos }] }))).status).toBe(400);
  }
  expect((await adm.put(`/revisao/laminas/${l.id}`, corpo(l, { revisado: 'sim' }))).status).toBe(400);
});

it('corrige questao e etapa; a pratica passa a usar a nova resposta', async () => {
  const q = modulo.questoes[0];
  const nova = modulo.laminas.find((l) => l.id === q.lamina_id).regioes.find((r) => r.id !== q.regiao_id);
  expect((await adm.put(`/revisao/questoes/${q.id}`, { enunciado: 'E agora?', explicacao: '', regiao_id: nova.id, revisado: true })).status).toBe(204);
  expect((await adm.post(`/atlas/questoes/${q.id}/resposta`, { regiao_id: nova.id })).body).toMatchObject({ certa: true, explicacao: null });
  const e = modulo.etapas[0];
  expect((await adm.put(`/revisao/etapas/${e.id}`, { nome: e.nome, texto: 'Texto novo', revisado: true })).status).toBe(204);
  expect((await adm.get('/atlas/rim')).body.etapas_nefron[0].texto).toBe('Texto novo');
  expect((await adm.put('/revisao/etapas/999999', { nome: 'a', texto: 'b', revisado: true })).status).toBe(404);
});

it('correcao salva nao e apagada ao carregar o conteudo de novo, mesmo sem aprovacao', async () => {
  const e = modulo.etapas[0];
  await adm.put(`/revisao/etapas/${e.id}`, { nome: e.nome, texto: 'Texto novo', revisado: false });
  await expect(carregar()).rejects.toThrow('já foi corrigido');
  expect((await recarregar()).etapas[0].texto).toBe('Texto novo');
});
