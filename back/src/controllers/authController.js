// Cadastro, login, convite e troca de senha
// (no Express 5 o erro de uma funcao async ja cai no tratador de erros do app.js, sem try/catch)
const db = require('../db');
const AppError = require('../utils/AppError');
const v = require('../utils/validacao');
const { abrirSessao, fecharSessao } = require('../utils/token');
const tentativas = require('../middlewares/limiteTentativas');
const senhas = require('../services/senhaService');
const convites = require('../services/conviteService');
const usuarios = require('../services/usuarioService');
const historico = require('../services/historicoService');

// Travas de login: contam so os erros, em 15 minutos
const JANELA_MIN = 15;
const travas = (email, ip) => [
  { chave: `login:${ip}:${email}`, maximo: 5 }, // mesma conta, mesmo lugar
  { chave: `login-ip:${ip}`, maximo: 20 }, // mesmo lugar testando varias contas
  { chave: `login:geral:${email}`, maximo: 50 }, // varios lugares mirando a mesma conta
];

// GET /auth/eu - quem esta logado (usuario null = ninguem)
async function eu(req, res) {
  res.json({ usuario: req.usuario ? usuarios.dadosPublicos(req.usuario) : null });
}

// POST /auth/cadastro - cria a conta. NAO concede acesso ao atlas.
async function cadastrar(req, res) {
  const dados = {
    nome: v.texto(req.body.nome, 'o nome'),
    email: v.email(req.body.email),
    instituicao: v.texto(req.body.instituicao, 'a instituição', { obrigatorio: false }),
    senha_hash: await senhas.gerarHash(v.senha(req.body.senha)),
  };
  const usuario = await db.transaction(async (trx) => {
    const novo = await usuarios.criar(trx, dados);
    await historico.registrar(trx, { autorId: novo.id, usuarioId: novo.id, acao: 'conta.cadastrar', descricao: 'Fez o próprio cadastro' });
    return novo;
  });
  abrirSessao(res, usuario);
  res.status(201).json({ usuario: usuarios.dadosPublicos(usuario) });
}

// POST /auth/login
async function login(req, res) {
  const email = v.email(req.body.email);
  const senha = req.body.senha;
  if (typeof senha !== 'string' || !senha || senha.length > 200) throw new AppError('Informe a senha');

  const lista = travas(email, req.ip);
  for (const { chave, maximo } of lista) {
    if ((await tentativas.contar(chave, JANELA_MIN)) >= maximo) {
      res.set('Retry-After', String(JANELA_MIN * 60));
      throw new AppError('Muitas tentativas de login. Aguarde 15 minutos e tente de novo.', 429);
    }
  }

  const usuario = await db('usuarios').where({ email }).first();
  const confere = await senhas.conferir(usuario?.senha_hash, senha);
  if (!confere || !usuario.ativo) {
    for (const { chave } of lista) await tentativas.registrar(chave);
    throw new AppError('E-mail ou senha inválidos', 401); // mesma mensagem em todos os casos
  }
  await tentativas.limpar(lista[0].chave);
  abrirSessao(res, usuario);
  res.json({ usuario: usuarios.dadosPublicos(usuario) });
}

// POST /auth/sair
async function sair(req, res) {
  fecharSessao(res);
  res.status(204).end();
}

// POST /auth/convite - cria ou redefine a senha com o link enviado pelo administrador
async function aceitarConvite(req, res) {
  const token = v.texto(req.body.token, 'o convite');
  const senha_hash = await senhas.gerarHash(v.senha(req.body.senha));
  const usuario = await db.transaction(async (trx) => {
    const id = await convites.consumir(trx, token);
    const atual = id && (await trx('usuarios').where({ id, ativo: true }).first());
    if (!atual) throw new AppError('Este convite não vale mais. Peça um novo ao administrador.', 400);
    await trx('usuarios').where({ id }).update({ senha_hash, versao_token: atual.versao_token + 1, updated_at: trx.fn.now() });
    await historico.registrar(trx, { autorId: id, usuarioId: id, acao: 'conta.senha', descricao: 'Definiu a senha pelo convite' });
    return trx('usuarios').where({ id }).first();
  });
  abrirSessao(res, usuario);
  res.json({ usuario: usuarios.dadosPublicos(usuario) });
}

// PATCH /auth/senha - troca a propria senha e encerra as outras sessoes
async function trocarSenha(req, res) {
  const nova = v.senha(req.body.nova_senha);
  if (!(await senhas.conferir(req.usuario.senha_hash, String(req.body.senha_atual || '')))) throw new AppError('Senha atual incorreta');
  const { id } = req.usuario;
  const senha_hash = await senhas.gerarHash(nova);
  await db.transaction(async (trx) => {
    await trx('usuarios').where({ id }).update({ senha_hash, versao_token: req.usuario.versao_token + 1, updated_at: trx.fn.now() });
    await historico.registrar(trx, { autorId: id, usuarioId: id, acao: 'conta.senha', descricao: 'Trocou a própria senha' });
  });
  abrirSessao(res, await db('usuarios').where({ id }).first());
  res.status(204).end();
}

module.exports = { eu, cadastrar, login, sair, aceitarConvite, trocarSenha };
