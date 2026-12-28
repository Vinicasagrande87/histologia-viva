const { request, app, db, criarUsuario, criarPlano, entrar, iniciar } = require('./setup');
const { hoje } = require('../src/utils/dataHora');
const seedAtlas = require('../seeds/02_atlas_exemplo');

iniciar();

let s;
let pessoa;
beforeEach(async () => {
  await seedAtlas.seed(db);
  pessoa = await criarUsuario();
  const plano = await criarPlano();
  await db('acessos').insert({ usuario_id: pessoa.id, plano_id: plano.id, inicio: hoje(), fim: null });
  s = await entrar(pessoa);
});

const rotas = async () => {
  const { id } = await db('laminas').first();
  const questao = await db('questoes').first();
  return [['get', '/atlas'], ['get', '/atlas/rim'], ['get', '/atlas/rim/questoes'], ['get', `/atlas/laminas/${id}/imagem`], ['post', `/atlas/questoes/${questao.id}/resposta`]];
};

describe('Acesso ao conteudo', () => {
  it('nenhuma rota, nem a imagem, abre sem login ou sem acesso vigente', async () => {
    const sem = await entrar(await criarUsuario());
    for (const [metodo, rota] of await rotas()) {
      expect([rota, (await request(app)[metodo](`/api${rota}`)).status]).toEqual([rota, 401]);
      expect([rota, (await sem[metodo](rota, {})).status]).toEqual([rota, 403]);
    }
  });

  it('revogar o acesso fecha a imagem na hora, sem ficar em cache', async () => {
    const { id } = await db('laminas').first();
    const r = await s.get(`/atlas/laminas/${id}/imagem`);
    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toMatch(/svg/);
    expect(r.headers['cache-control']).toBe('no-store');
    await db('acessos').update({ revogado_em: new Date() });
    expect((await s.get(`/atlas/laminas/${id}/imagem`)).status).toBe(403);
  });

  it('modulo em preparacao aparece na lista, mas o conteudo dele nao abre', async () => {
    const { orgaos } = (await s.get('/atlas')).body;
    expect(orgaos).toHaveLength(16);
    expect(orgaos.filter((o) => o.publicado).map((o) => o.slug)).toEqual(['rim']);
    expect((await s.get('/atlas/figado')).status).toBe(404);
    const todas = await rotas();
    await db('orgaos').update({ publicado: false });
    for (const [metodo, rota] of todas.slice(1)) expect([rota, (await s[metodo](rota, { regiao_id: 1 })).status]).toEqual([rota, 404]);
  });

  it('nao entrega arquivo fora da pasta de conteudo', async () => {
    const { id } = await db('laminas').first();
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    for (const arquivo of ['../.env', '../package.json', 'nao-existe.svg']) {
      await db('laminas').where({ id }).update({ arquivo });
      expect((await s.get(`/atlas/laminas/${id}/imagem`)).status).toBe(404);
    }
    log.mockRestore();
  });
});

describe('Modulo do rim', () => {
  it('traz laminas com fonte, licenca e contornos relativos, e a versao alterada', async () => {
    const { laminas, etapas_nefron, total_questoes } = (await s.get('/atlas/rim')).body;
    expect(total_questoes).toBe(9);
    expect(etapas_nefron.map((e) => e.chave)).toEqual(['corpusculo', 'proximal', 'descendente', 'ascendente', 'distal', 'coletor']);
    const ultra = laminas.filter((l) => l.grupo === 'ultraestrutura');
    expect([laminas.length, ultra.length]).toEqual([9, 6]);
    expect(ultra.every((l) => l.alterada?.regioes.length)).toBe(true);
    for (const l of laminas) {
      expect(l.fonte.licenca).toBeTruthy();
      expect(l.regioes.flatMap((r) => r.pontos).flat().every((n) => n >= 0 && n <= 1)).toBe(true);
    }
  });

  it('o banco recusa imagem sem fonte e fonte sem licenca', async () => {
    const lamina = await db('laminas').first();
    await expect(db('laminas').where({ id: lamina.id }).update({ fonte_id: null })).rejects.toThrow();
    await expect(db('fontes').insert({ titulo: 'x', autor: 'y' })).rejects.toThrow();
  });
});

describe('Pratica', () => {
  it('as questoes nao revelam nomes nem resposta', async () => {
    const lista = (await s.get('/atlas/rim/questoes')).body;
    expect(lista).toHaveLength(9);
    for (const q of lista) {
      expect(Object.keys(q).sort()).toEqual(['enunciado', 'id', 'lamina', 'regioes']);
      for (const r of q.regioes) expect(Object.keys(r).sort()).toEqual(['id', 'pontos']);
    }
  });

  it('corrige no servidor e recusa estrutura de outra lamina', async () => {
    const [q] = (await s.get('/atlas/rim/questoes')).body;
    const { regiao_id } = await db('questoes').where({ id: q.id }).first();
    const responder = (id) => s.post(`/atlas/questoes/${q.id}/resposta`, { regiao_id: id });
    expect((await responder(regiao_id)).body).toMatchObject({ certa: true, regiao_certa_id: regiao_id });
    expect((await responder(q.regioes.find((r) => r.id !== regiao_id).id)).body).toMatchObject({ certa: false, regiao_certa_id: regiao_id });
    const outra = await db('regioes').whereNot({ lamina_id: q.lamina.id }).first();
    expect((await responder(outra.id)).status).toBe(400);
  });
});
