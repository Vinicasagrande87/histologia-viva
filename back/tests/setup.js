// Funcoes compartilhadas pelos testes. Cada arquivo de teste tem o proprio banco em memoria.
const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');
const { gerarHash } = require('../src/services/senhaService');

const SENHA = 'senha-de-teste';
let contador = 0;

async function limparBanco() {
  for (const t of ['etapas_nefron', 'questoes', 'regioes', 'laminas', 'fontes', 'orgaos', 'historico', 'tentativas_acesso', 'pedidos', 'acessos', 'autorizacoes_plano', 'convites', 'planos', 'usuarios']) await db(t).del();
}

async function criarUsuario(campos = {}) {
  contador += 1;
  const [{ id }] = await db('usuarios')
    .insert({ nome: `Pessoa ${contador}`, email: `pessoa${contador}@teste.com`, senha_hash: await gerarHash(SENHA), ...campos })
    .returning('id');
  return db('usuarios').where({ id }).first();
}

async function criarPlano(campos = {}) {
  const [{ id }] = await db('planos').insert({ nome: 'Plano Teste', preco_centavos: 1000, duracao_dias: 30, ...campos }).returning('id');
  return db('planos').where({ id }).first();
}

const lerCsrf = (resposta) => {
  const cookie = (resposta.headers['set-cookie'] || []).find((c) => c.startsWith('XSRF-TOKEN='));
  return cookie?.split(';')[0].split('=')[1];
};

// Cliente que guarda cookies e manda o cabecalho CSRF, como o navegador com o Angular
async function entrar(usuario, senha = SENHA) {
  const agente = request.agent(app);
  const resposta = await agente.post('/api/auth/login').send({ email: usuario.email, senha });
  if (resposta.status !== 200) throw new Error(`login falhou: ${resposta.status}`);
  const csrf = lerCsrf(resposta);
  const chamar = (metodo) => (rota, corpo) => agente[metodo](`/api${rota}`).set('X-XSRF-TOKEN', csrf).send(corpo);
  return { agente, csrf, get: (rota) => agente.get(`/api${rota}`), post: chamar('post'), patch: chamar('patch'), put: chamar('put'), delete: chamar('delete') };
}

const iniciar = () => {
  beforeAll(() => db.migrate.latest());
  beforeEach(limparBanco);
  afterAll(() => db.destroy());
};

module.exports = { request, app, db, SENHA, criarUsuario, criarPlano, entrar, iniciar };
