// autorizacoes_plano: a pessoa PODE contratar o plano (nao da acesso ao atlas)
// acessos: a pessoa TEM acesso ao atlas durante o periodo
exports.up = async (knex) => {
  await knex.schema.createTable('autorizacoes_plano', (table) => {
    table.increments('id').primary();
    table.integer('usuario_id').unsigned().notNullable().references('id').inTable('usuarios');
    table.integer('plano_id').unsigned().notNullable().references('id').inTable('planos');
    table.integer('autorizado_por').unsigned().references('id').inTable('usuarios');
    table.timestamp('revogado_em');
    table.timestamps(true, true);
    table.index(['usuario_id', 'plano_id']);
  });
  await knex.schema.createTable('acessos', (table) => {
    table.increments('id').primary();
    table.integer('usuario_id').unsigned().notNullable().references('id').inTable('usuarios');
    table.integer('plano_id').unsigned().notNullable().references('id').inTable('planos');
    table.date('inicio').notNullable(); // "AAAA-MM-DD", no horario de Brasilia
    table.date('fim'); // ultimo dia com acesso (inclusive); vazio = sem prazo
    table.integer('liberado_por').unsigned().references('id').inTable('usuarios');
    table.timestamp('revogado_em');
    table.timestamps(true, true);
    table.index(['usuario_id', 'fim']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('acessos');
  await knex.schema.dropTableIfExists('autorizacoes_plano');
};
