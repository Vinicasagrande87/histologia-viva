// Planos. Preco em centavos para nao ter erro de arredondamento.
exports.up = (knex) =>
  knex.schema.createTable('planos', (table) => {
    table.increments('id').primary();
    table.string('nome').notNullable();
    table.text('descricao');
    table.integer('preco_centavos').notNullable();
    table.integer('duracao_dias'); // vazio = sem prazo definido
    table.boolean('ativo').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

exports.down = (knex) => knex.schema.dropTableIfExists('planos');
