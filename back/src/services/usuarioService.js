// Regras de usuario usadas por mais de um controller
const db = require('../db');
const AppError = require('../utils/AppError');
const historico = require('./historicoService');
const { paraIso } = require('../utils/dataHora');

// O que pode sair pela API (nunca o hash da senha)
const dadosPublicos = (u) => ({
  id: u.id,
  nome: u.nome,
  email: u.email,
  instituicao: u.instituicao,
  papel: u.papel,
  ativo: Boolean(u.ativo),
  tem_senha: Boolean(u.senha_hash),
  criado_em: paraIso(u.created_at),
});

// Traduz a violacao de e-mail unico (SQLite e Postgres) para uma mensagem clara
function tratarEmailRepetido(erro) {
  if (erro.code === 'SQLITE_CONSTRAINT_UNIQUE' || erro.code === '23505') throw new AppError('Já existe um cadastro com este e-mail', 409);
  throw erro;
}

async function criar(conexao, dados) {
  const [{ id }] = await conexao('usuarios').insert(dados).returning('id').catch(tratarEmailRepetido);
  return conexao('usuarios').where({ id }).first();
}

// Nunca deixa o sistema sem nenhum administrador ativo
async function garantirOutroAdmin(conexao, usuario) {
  if (usuario.papel !== 'administrador' || !usuario.ativo) return;
  const outro = await conexao('usuarios').where({ papel: 'administrador', ativo: true }).whereNot({ id: usuario.id }).first();
  if (!outro) throw new AppError('Este é o único administrador ativo. Defina outro antes de continuar.', 409);
}

// LGPD: apaga os dados pessoais e encerra os acessos. Pedidos e historico ficam, sem identificar a pessoa.
async function excluir(usuario, autorId) {
  await db.transaction(async (trx) => {
    await garantirOutroAdmin(trx, usuario);
    const agora = new Date();
    await trx('convites').where({ usuario_id: usuario.id }).del();
    await trx('tentativas_acesso').where('chave', 'like', `login:%${usuario.email}`).del();
    await trx('autorizacoes_plano').where({ usuario_id: usuario.id }).whereNull('revogado_em').update({ revogado_em: agora });
    await trx('acessos').where({ usuario_id: usuario.id }).whereNull('revogado_em').update({ revogado_em: agora });
    await trx('usuarios')
      .where({ id: usuario.id })
      .update({
        nome: 'Conta excluída',
        email: `excluido-${usuario.id}@excluido.invalid`,
        instituicao: null,
        senha_hash: null,
        ativo: false,
        excluido_em: agora,
        versao_token: usuario.versao_token + 1,
        updated_at: trx.fn.now(),
      });
    await historico.registrar(trx, { autorId, usuarioId: usuario.id, acao: 'conta.excluir', descricao: 'Excluiu a conta e os dados pessoais' });
  });
}

module.exports = { dadosPublicos, tratarEmailRepetido, criar, garantirOutroAdmin, excluir };
