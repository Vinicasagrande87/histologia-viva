// Consultas do painel do administrador: resumo, pedidos e historico
const db = require('../db');
const v = require('../utils/validacao');
const { hoje, somarDias, paraIso } = require('../utils/dataHora');
const acessos = require('../services/acessoService');

const POR_PAGINA = 50;

// GET /painel
async function resumo(req, res) {
  const contar = async (consulta) => Number((await consulta.first()).total);
  const vigentes = () => acessos.filtrarVigentes(db('acessos'));
  const [participantes, com_acesso, vencendo, planos_ativos, pedidos_pendentes] = await Promise.all([
    contar(db('usuarios').where({ papel: 'participante' }).whereNull('excluido_em').count({ total: '*' })),
    contar(vigentes().countDistinct({ total: 'usuario_id' })),
    contar(vigentes().where('fim', '<=', somarDias(hoje(), 30)).countDistinct({ total: 'usuario_id' })),
    contar(db('planos').where({ ativo: true }).count({ total: '*' })),
    contar(db('pedidos').where({ situacao: 'pendente' }).count({ total: '*' })),
  ]);
  res.json({ participantes, com_acesso, vencendo, planos_ativos, pedidos_pendentes });
}

// GET /pedidos
async function pedidos(req, res) {
  res.json(await acessos.listarPedidos());
}

// GET /historico?acao=acesso&pagina=1
async function historico(req, res) {
  const pagina = v.pagina(req.query.pagina);
  const consulta = db('historico as h');
  const grupo = String(req.query.acao || '');
  if (['conta', 'participante', 'plano', 'acesso', 'conteudo'].includes(grupo)) consulta.where('h.acao', 'like', `${grupo}.%`);
  const { total } = await consulta.clone().count({ total: '*' }).first();
  const linhas = await consulta
    .leftJoin('usuarios as autor', 'autor.id', 'h.autor_id')
    .leftJoin('usuarios as alvo', 'alvo.id', 'h.usuario_id')
    .orderBy('h.id', 'desc')
    .limit(POR_PAGINA)
    .offset((pagina - 1) * POR_PAGINA)
    .select('h.id', 'h.acao', 'h.descricao', 'h.created_at', 'autor.nome as autor', 'alvo.nome as pessoa');
  res.json({
    itens: linhas.map(({ created_at, ...h }) => ({ ...h, criado_em: paraIso(created_at) })),
    total: Number(total),
    paginas: Math.max(Math.ceil(Number(total) / POR_PAGINA), 1),
  });
}

module.exports = { resumo, pedidos, historico };
