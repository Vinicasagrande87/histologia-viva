// Dados FICTICIOS para desenvolvimento. Apaga tudo que existe no banco antes de inserir.
// As senhas sao publicas: por isso o seed se recusa a rodar em producao.
const { gerarHash } = require('../src/services/senhaService');
const { hoje, somarDias } = require('../src/utils/dataHora');

exports.seed = async (knex) => {
  if (process.env.NODE_ENV === 'production') throw new Error('O seed de exemplo nao pode rodar em producao');

  for (const tabela of ['historico', 'tentativas_acesso', 'pedidos', 'acessos', 'autorizacoes_plano', 'convites', 'planos', 'usuarios']) {
    await knex(tabela).del();
  }

  const senha_hash = await gerarHash('histologia123');
  await knex('usuarios').insert([
    { id: 1, nome: 'Administrador Exemplo', email: 'admin@exemplo.com', instituicao: null, senha_hash, papel: 'administrador' },
    { id: 2, nome: 'Ana Exemplo', email: 'ana@exemplo.com', instituicao: 'Universidade Exemplo', senha_hash, papel: 'participante' },
    { id: 3, nome: 'Bento Exemplo', email: 'bento@exemplo.com', instituicao: 'Universidade Exemplo', senha_hash, papel: 'participante' },
    { id: 4, nome: 'Carla Exemplo', email: 'carla@exemplo.com', instituicao: null, senha_hash, papel: 'participante' },
    { id: 5, nome: 'Davi Exemplo', email: 'davi@exemplo.com', instituicao: null, senha_hash: null, papel: 'participante' },
  ]);

  // Nomes, precos e duracoes inventados: as regras reais dependem do Dr. Bruno
  await knex('planos').insert([
    { id: 1, nome: 'Mensal (exemplo)', descricao: 'Plano fictício de 30 dias.', preco_centavos: 3990, duracao_dias: 30, ativo: true },
    { id: 2, nome: 'Semestral (exemplo)', descricao: 'Plano fictício de 180 dias.', preco_centavos: 19990, duracao_dias: 180, ativo: true },
    { id: 3, nome: 'Turma antiga (exemplo)', descricao: 'Plano fictício desativado.', preco_centavos: 9990, duracao_dias: null, ativo: false },
  ]);

  const dia = hoje();
  await knex('autorizacoes_plano').insert([
    { usuario_id: 2, plano_id: 2, autorizado_por: 1 },
    { usuario_id: 3, plano_id: 1, autorizado_por: 1 },
    { usuario_id: 3, plano_id: 2, autorizado_por: 1 },
  ]);
  await knex('acessos').insert([
    { usuario_id: 2, plano_id: 2, inicio: somarDias(dia, -20), fim: somarDias(dia, 159), liberado_por: 1 }, // vigente
    { usuario_id: 4, plano_id: 1, inicio: somarDias(dia, -60), fim: somarDias(dia, -31), liberado_por: 1 }, // vencido
  ]);
  await knex('pedidos').insert([
    { usuario_id: 2, plano_id: 2, valor_centavos: 19990, situacao: 'pago' },
    { usuario_id: 3, plano_id: 1, valor_centavos: 3990, situacao: 'pendente' },
    { usuario_id: 4, plano_id: 1, valor_centavos: 3990, situacao: 'cancelado' },
  ]);
  await knex('historico').insert([{ autor_id: null, usuario_id: null, acao: 'sistema.exemplo', descricao: 'Dados de exemplo criados' }]);

  // No Postgres, inserir com id fixo nao avanca o contador; sem isto o proximo cadastro falharia
  if (knex.client.config.client === 'pg') {
    for (const t of ['usuarios', 'planos']) await knex.raw(`select setval(pg_get_serial_sequence('${t}', 'id'), (select max(id) from ${t}))`);
  }
};
