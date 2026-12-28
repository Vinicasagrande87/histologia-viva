// Consultas de acesso, autorizacao e pedidos de um usuario
const db = require('../db');
const { hoje, paraIso } = require('../utils/dataHora');

function situacaoDe(acesso, dia = hoje()) {
  if (acesso.revogado_em) return 'revogado';
  if (acesso.inicio > dia) return 'futuro';
  if (acesso.fim && acesso.fim < dia) return 'vencido';
  return 'vigente';
}

// Filtro reutilizado nas consultas: acessos que valem no dia
function filtrarVigentes(consulta, dia = hoje()) {
  return consulta
    .whereNull('acessos.revogado_em')
    .where('acessos.inicio', '<=', dia)
    .where((q) => q.whereNull('acessos.fim').orWhere('acessos.fim', '>=', dia));
}

const vigente = (usuarioId) => filtrarVigentes(db('acessos').where({ usuario_id: usuarioId })).first();

async function listarAcessos(usuarioId) {
  const linhas = await db('acessos')
    .join('planos', 'planos.id', 'acessos.plano_id')
    .where('acessos.usuario_id', usuarioId)
    .orderBy('acessos.id', 'desc')
    .select('acessos.id', 'acessos.plano_id', 'planos.nome as plano', 'acessos.inicio', 'acessos.fim', 'acessos.revogado_em');
  return linhas.map(({ revogado_em, ...a }) => ({ ...a, situacao: situacaoDe({ ...a, revogado_em }) }));
}

const listarAutorizacoes = (usuarioId) =>
  db('autorizacoes_plano as a')
    .join('planos', 'planos.id', 'a.plano_id')
    .where('a.usuario_id', usuarioId)
    .whereNull('a.revogado_em')
    .orderBy('planos.nome')
    .select('a.id', 'a.plano_id', 'planos.nome as plano', 'planos.descricao', 'planos.preco_centavos', 'planos.duracao_dias', 'planos.ativo')
    .then((linhas) => linhas.map((l) => ({ ...l, ativo: Boolean(l.ativo) })));

async function listarPedidos(usuarioId) {
  const consulta = db('pedidos')
    .join('planos', 'planos.id', 'pedidos.plano_id')
    .join('usuarios', 'usuarios.id', 'pedidos.usuario_id')
    .orderBy('pedidos.id', 'desc')
    .select('pedidos.id', 'pedidos.usuario_id', 'usuarios.nome as participante', 'planos.nome as plano', 'pedidos.valor_centavos', 'pedidos.situacao', 'pedidos.created_at');
  if (usuarioId) consulta.where('pedidos.usuario_id', usuarioId);
  return (await consulta).map(({ created_at, ...p }) => ({ ...p, criado_em: paraIso(created_at) }));
}

module.exports = { filtrarVigentes, vigente, listarAcessos, listarAutorizacoes, listarPedidos };
