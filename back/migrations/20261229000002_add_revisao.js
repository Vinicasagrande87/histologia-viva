// Revisao do conteudo pelo Dr. Bruno e registro do que mudou em cada imagem (exigido pelas licencas CC)
const TABELAS = ['laminas', 'questoes', 'etapas_nefron'];

exports.up = async (knex) => {
  for (const tabela of TABELAS) await knex.schema.alterTable(tabela, (t) => t.boolean('revisado').notNullable().defaultTo(false));
  await knex.schema.alterTable('laminas', (t) => t.string('modificacoes')); // ex: "Imagem reduzida."
};

exports.down = async (knex) => {
  await knex.schema.alterTable('laminas', (t) => t.dropColumn('modificacoes'));
  for (const tabela of TABELAS) await knex.schema.alterTable(tabela, (t) => t.dropColumn('revisado'));
};
