const { request, app, db, SENHA, criarUsuario, criarPlano, entrar, iniciar } = require('./setup');
const { hoje, somarDias } = require('../src/utils/dataHora');

iniciar();

let admin;
let adm;
let pessoa;
let plano;
beforeEach(async () => {
  admin = await criarUsuario({ papel: 'administrador' });
  adm = await entrar(admin);
  pessoa = await criarUsuario();
  plano = await criarPlano();
});

const acoes = async () => (await db('historico').orderBy('id')).map((h) => h.acao);

describe('Permissoes', () => {
  const rotas = [
    ['get', '/painel'], ['get', '/pedidos'], ['get', '/historico'],
    ['get', '/revisao'], ['get', '/revisao/rim'], ['put', '/revisao/laminas/1'], ['put', '/revisao/questoes/1'], ['put', '/revisao/etapas/1'],
    ['get', '/planos'], ['post', '/planos'], ['patch', '/planos/1'],
    ['get', '/participantes'], ['post', '/participantes'], ['post', '/participantes/lote'],
    ['get', '/participantes/1'], ['patch', '/participantes/1'], ['delete', '/participantes/1'],
    ['post', '/participantes/1/convite'], ['post', '/participantes/1/autorizacoes'], ['delete', '/participantes/1/autorizacoes/1'],
    ['post', '/participantes/1/acessos'], ['patch', '/participantes/1/acessos/1'], ['delete', '/participantes/1/acessos/1'],
  ];

  it.each(['participante', 'editor'])('%s nao usa nenhuma rota de administrador', async (papel) => {
    const s = await entrar(await criarUsuario({ papel }));
    for (const [metodo, rota] of rotas) expect([rota, (await s[metodo](rota, {})).status]).toEqual([rota, 403]);
  });

  it('sem login, tudo responde 401', async () => {
    for (const [metodo, rota] of [...rotas, ['get', '/conta'], ['get', '/atlas']]) {
      expect([rota, (await request(app)[metodo](`/api${rota}`).send({})).status]).toEqual([rota, 401]);
    }
  });
});

describe('Liberacao de acesso', () => {
  it('autorizar permite contratar, mas nao abre o atlas; liberar abre; revogar fecha', async () => {
    const s = await entrar(pessoa);
    expect((await adm.post(`/participantes/${pessoa.id}/autorizacoes`, { plano_id: plano.id })).status).toBe(201);
    expect((await s.get('/conta')).body.autorizacoes).toHaveLength(1);
    expect((await s.get('/atlas')).status).toBe(403);

    expect((await adm.post(`/participantes/${pessoa.id}/acessos`, { plano_id: plano.id })).status).toBe(201);
    expect((await s.get('/atlas')).status).toBe(200);

    const { acessos } = (await adm.get(`/participantes/${pessoa.id}`)).body;
    expect(acessos[0]).toMatchObject({ situacao: 'vigente', inicio: hoje(), fim: somarDias(hoje(), 29) }); // 30 dias contando hoje
    expect((await adm.delete(`/participantes/${pessoa.id}/acessos/${acessos[0].id}`)).status).toBe(204);
    expect((await s.get('/atlas')).status).toBe(403);
    expect(await acoes()).toEqual(['plano.autorizar', 'acesso.liberar', 'acesso.revogar']);
  });

  it('respeita as datas: vale no ultimo dia, nao vale vencido nem antes de comecar', async () => {
    const s = await entrar(pessoa);
    const casos = [[somarDias(hoje(), -5), hoje(), 200], [somarDias(hoje(), -5), somarDias(hoje(), -1), 403], [somarDias(hoje(), 1), null, 403], [hoje(), null, 200]];
    for (const [inicio, fim, status] of casos) {
      await db('acessos').del();
      await db('acessos').insert({ usuario_id: pessoa.id, plano_id: plano.id, inicio, fim });
      expect([inicio, fim, (await s.get('/atlas')).status]).toEqual([inicio, fim, status]);
    }
  });

  it('prorroga, tira o prazo e recusa datas invalidas', async () => {
    const rota = `/participantes/${pessoa.id}/acessos`;
    await adm.post(rota, { plano_id: plano.id });
    const { id } = await db('acessos').first();
    const fim = somarDias(hoje(), 90);
    expect((await adm.patch(`${rota}/${id}`, { fim })).status).toBe(200);
    expect((await db('acessos').first()).fim).toBe(fim);
    expect((await adm.patch(`${rota}/${id}`, { fim: null })).status).toBe(200);
    for (const ruim of ['2026-02-31', '31/12/2027', 5, undefined, '2000-01-01']) expect((await adm.patch(`${rota}/${id}`, { fim: ruim })).status).toBe(400);
    expect((await adm.post(rota, { plano_id: plano.id })).status).toBe(409); // ja tem acesso vigente
  });

  it('nao mexe no acesso de outra pessoa pela URL errada', async () => {
    await adm.post(`/participantes/${pessoa.id}/acessos`, { plano_id: plano.id });
    const { id } = await db('acessos').first();
    expect((await adm.delete(`/participantes/${admin.id}/acessos/${id}`)).status).toBe(404);
  });

  it('plano desativado nao pode ser autorizado nem liberado', async () => {
    await adm.patch(`/planos/${plano.id}`, { ativo: false });
    expect((await adm.post(`/participantes/${pessoa.id}/autorizacoes`, { plano_id: plano.id })).status).toBe(400);
    expect((await adm.post(`/participantes/${pessoa.id}/acessos`, { plano_id: plano.id })).status).toBe(400);
  });
});

describe('Pre-cadastro e convite', () => {
  it('a pessoa cria a senha pelo convite, que so vale uma vez', async () => {
    const r = await adm.post('/participantes', { nome: 'Nova', email: 'nova@teste.com', plano_id: plano.id });
    expect(r.status).toBe(201);
    expect((await db('convites').first()).token_hash).not.toBe(r.body.convite);
    const aceitar = () => request(app).post('/api/auth/convite').send({ token: r.body.convite, senha: 'minha-senha' });
    expect((await aceitar()).status).toBe(200);
    expect((await aceitar()).status).toBe(400);
    const s = await entrar({ email: 'nova@teste.com' }, 'minha-senha');
    expect((await s.get('/conta')).body.autorizacoes).toHaveLength(1);
    expect((await s.get('/atlas')).status).toBe(403);
  });

  it('convite vencido, substituido ou de conta desativada nao vale', async () => {
    const gerar = async () => (await adm.post(`/participantes/${pessoa.id}/convite`)).body.convite;
    const usar = async (token) => (await request(app).post('/api/auth/convite').send({ token, senha: 'minha-senha' })).status;
    const antigo = await gerar();
    const atual = await gerar();
    expect(await usar(antigo)).toBe(400);
    await db('convites').update({ expira_em: new Date(Date.now() - 1000) });
    expect(await usar(atual)).toBe(400);
    const outro = await gerar();
    await db('usuarios').where({ id: pessoa.id }).update({ ativo: false });
    expect(await usar(outro)).toBe(400);
  });

  it('lote cria os validos e aponta os erros', async () => {
    const pessoas = [{ nome: 'A', email: 'a@teste.com' }, { nome: 'B', email: pessoa.email }, { nome: '', email: 'c@teste.com' }, null];
    const r = await adm.post('/participantes/lote', { pessoas, plano_id: plano.id });
    expect(r.status).toBe(201);
    expect(r.body.resultados.map((x) => Boolean(x.convite))).toEqual([true, false, false, false]);
    expect(await db('usuarios').where({ email: 'a@teste.com' })).toHaveLength(1);
    expect(await db('autorizacoes_plano')).toHaveLength(1);
  });
});

describe('Participantes', () => {
  it('busca trata % e _ como texto e filtra por acesso', async () => {
    await criarUsuario({ nome: 'Desconto 100%' });
    expect((await adm.get(`/participantes?busca=${encodeURIComponent('100%')}`)).body.total).toBe(1);
    expect((await adm.get('/participantes?busca=_')).body.total).toBe(0);
    await adm.post(`/participantes/${pessoa.id}/acessos`, { plano_id: plano.id });
    const com = (await adm.get('/participantes?acesso=com')).body;
    expect(com.itens.map((u) => u.id)).toEqual([pessoa.id]);
    expect((await adm.get('/participantes?acesso=sem')).body.total).toBe(2);
  });

  it('nao deixa o sistema sem administrador', async () => {
    expect((await adm.patch(`/participantes/${admin.id}`, { papel: 'participante' })).status).toBe(409);
    expect((await adm.patch(`/participantes/${admin.id}`, { ativo: false })).status).toBe(409);
    expect((await adm.delete(`/participantes/${admin.id}`)).status).toBe(409);
    expect((await adm.delete('/conta', { senha: SENHA })).status).toBe(409);
  });

  it('edita, registra no historico e some da lista ao excluir', async () => {
    expect((await adm.patch(`/participantes/${pessoa.id}`, { papel: 'editor' })).status).toBe(200);
    expect((await adm.patch(`/participantes/${pessoa.id}`, { email: admin.email })).status).toBe(409);
    expect((await adm.delete(`/participantes/${pessoa.id}`)).status).toBe(204);
    expect((await adm.get(`/participantes/${pessoa.id}`)).status).toBe(404);
    const { itens } = (await adm.get('/historico?acao=participante')).body;
    expect(itens[0]).toMatchObject({ autor: admin.nome, pessoa: 'Conta excluída', descricao: 'Mudou o papel de participante para editor' });
    expect(new Date(itens[0].criado_em).getTime()).toBeGreaterThan(Date.now() - 60_000);
  });
});

describe('Planos e painel', () => {
  it('cria, edita e registra; recusa valores invalidos', async () => {
    const r = await adm.post('/planos', { nome: 'Anual', preco_centavos: 29990, duracao_dias: 365 });
    expect(r.status).toBe(201);
    expect((await adm.patch(`/planos/${r.body.id}`, { duracao_dias: null })).body.duracao_dias).toBeNull();
    for (const ruim of [{ preco_centavos: -1 }, { preco_centavos: 10.5 }, { duracao_dias: 0 }, { nome: '' }]) {
      expect((await adm.patch(`/planos/${r.body.id}`, ruim)).status).toBe(400);
    }
    expect(await acoes()).toEqual(['plano.criar', 'plano.editar']);
  });

  it('resume os numeros', async () => {
    await adm.post(`/participantes/${pessoa.id}/acessos`, { plano_id: plano.id });
    expect((await adm.get('/painel')).body).toEqual({ participantes: 1, com_acesso: 1, vencendo: 1, planos_ativos: 1, pedidos_pendentes: 0 });
  });

  it('o seed de exemplo roda sobre as migrations e as migrations voltam atras', async () => {
    await db.seed.run();
    expect(await db('usuarios')).toHaveLength(5);
    await db.migrate.rollback(undefined, true);
    expect(await db.schema.hasTable('usuarios')).toBe(false);
    await db.migrate.latest();
  });
});
