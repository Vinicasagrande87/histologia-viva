const { request, app, db, SENHA, criarUsuario, entrar, iniciar } = require('./setup');

iniciar();

const novo = { nome: 'Maria', email: 'Maria@Teste.com', instituicao: '', senha: 'senha-segura' };

describe('Cadastro', () => {
  it('cria a conta como participante e NAO da acesso ao atlas', async () => {
    const agente = request.agent(app);
    const r = await agente.post('/api/auth/cadastro').send({ ...novo, papel: 'administrador' });
    expect(r.status).toBe(201);
    expect(r.body.usuario).toMatchObject({ email: 'maria@teste.com', papel: 'participante', instituicao: null });
    expect(JSON.stringify(r.body)).not.toContain('argon2');
    expect((await agente.get('/api/atlas')).status).toBe(403);
  });

  it('guarda a senha com Argon2id', async () => {
    await request(app).post('/api/auth/cadastro').send(novo);
    expect((await db('usuarios').first()).senha_hash).toMatch(/^\$argon2id\$/);
  });

  it('recusa e-mail repetido, senha curta e dados invalidos', async () => {
    await request(app).post('/api/auth/cadastro').send(novo);
    expect((await request(app).post('/api/auth/cadastro').send(novo)).status).toBe(409);
    expect((await request(app).post('/api/auth/cadastro').send({ ...novo, email: 'b@b.com', senha: 'curta' })).status).toBe(400);
    expect((await request(app).post('/api/auth/cadastro').send({ ...novo, email: 'sem-arroba' })).status).toBe(400);
    expect((await request(app).post('/api/auth/cadastro').send({ ...novo, nome: { a: 1 } })).status).toBe(400);
    expect((await request(app).post('/api/auth/cadastro')).status).toBe(400);
  });

  it('limita a quantidade de cadastros por IP', async () => {
    for (let i = 0; i < 10; i += 1) await request(app).post('/api/auth/cadastro').send({});
    expect((await request(app).post('/api/auth/cadastro').send(novo)).status).toBe(429);
  });
});

describe('Login', () => {
  it('usa cookie httpOnly e sameSite, sem devolver o token no corpo', async () => {
    const u = await criarUsuario();
    const r = await request(app).post('/api/auth/login').send({ email: u.email, senha: SENHA });
    const cookie = r.headers['set-cookie'].find((c) => c.startsWith('hv_sessao='));
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    expect(r.body.token).toBeUndefined();
  });

  it('da a mesma resposta para senha errada, e-mail inexistente, conta inativa e sem senha', async () => {
    const a = await criarUsuario();
    const inativa = await criarUsuario({ ativo: false });
    const semSenha = await criarUsuario({ senha_hash: null });
    const respostas = [];
    for (const [email, senha] of [[a.email, 'errada'], ['nao@existe.com', SENHA], [inativa.email, SENHA], [semSenha.email, SENHA]]) {
      respostas.push(await request(app).post('/api/auth/login').send({ email, senha }));
    }
    for (const r of respostas) {
      expect(r.status).toBe(401);
      expect(r.body.erro).toBe('E-mail ou senha inválidos');
    }
  });

  it('bloqueia depois de 5 erros, mesmo com a senha certa', async () => {
    const u = await criarUsuario();
    for (let i = 0; i < 5; i += 1) await request(app).post('/api/auth/login').send({ email: u.email, senha: 'errada' });
    expect((await request(app).post('/api/auth/login').send({ email: u.email, senha: SENHA })).status).toBe(429);
  });
});

describe('Sessao', () => {
  it('recusa alteracao sem o cabecalho CSRF ou com ele errado', async () => {
    const s = await entrar(await criarUsuario());
    expect((await s.agente.patch('/api/conta').send({ nome: 'X' })).status).toBe(403);
    expect((await s.agente.patch('/api/conta').set('X-XSRF-TOKEN', 'errado').send({ nome: 'X' })).status).toBe(403);
    expect((await s.patch('/conta', { nome: 'X' })).status).toBe(200);
  });

  it('recusa token adulterado', async () => {
    const r = await request(app).get('/api/conta').set('Cookie', 'hv_sessao=abc.def.ghi');
    expect(r.status).toBe(401);
  });

  it('desativar a conta derruba a sessao na hora', async () => {
    const u = await criarUsuario();
    const s = await entrar(u);
    await db('usuarios').where({ id: u.id }).update({ ativo: false });
    expect((await s.get('/conta')).status).toBe(401);
  });

  it('trocar a senha encerra as outras sessoes e mantem a atual', async () => {
    const u = await criarUsuario();
    const [atual, outra] = [await entrar(u), await entrar(u)];
    expect((await atual.patch('/auth/senha', { senha_atual: 'errada', nova_senha: 'outra-senha' })).status).toBe(400);
    expect((await atual.patch('/auth/senha', { senha_atual: SENHA, nova_senha: 'outra-senha' })).status).toBe(204);
    expect((await atual.get('/conta')).status).toBe(200);
    expect((await outra.get('/conta')).status).toBe(401);
  });

  it('sair encerra a sessao', async () => {
    const s = await entrar(await criarUsuario());
    await s.post('/auth/sair');
    expect((await s.get('/auth/eu')).body.usuario).toBeNull();
  });
});

describe('Excluir a propria conta', () => {
  it('exige a senha, apaga os dados pessoais e corta o acesso', async () => {
    const u = await criarUsuario({ nome: 'Fulana Sigilosa', instituicao: 'Lugar' });
    const s = await entrar(u);
    expect((await s.delete('/conta', { senha: 'errada' })).status).toBe(400);
    expect((await s.delete('/conta', { senha: SENHA })).status).toBe(204);
    const depois = await db('usuarios').where({ id: u.id }).first();
    expect(depois).toMatchObject({ nome: 'Conta excluída', instituicao: null, senha_hash: null });
    expect(depois.email).not.toBe(u.email);
    expect(JSON.stringify(await db('historico'))).not.toMatch(/Sigilosa|pessoa\d+@/);
    expect(JSON.stringify(await db('tentativas_acesso'))).not.toContain(u.email);
    expect((await request(app).post('/api/auth/login').send({ email: u.email, senha: SENHA })).status).toBe(401);
  });
});
