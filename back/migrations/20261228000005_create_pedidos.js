// Pedidos. Nesta etapa so existem os de exemplo: o pagamento real entra na etapa 4.
exports.up = (knex) =>
  knex.schema.createTable('pedidos', (table) => {
    table.increments('id').primary();
    table.integer('usuario_id').unsigned().notNullable().references('id').inTable('usuarios');
    table.integer('plano_id').unsigned().notNullable().references('id').inTable('planos');
    table.integer('valor_centavos').notNullable(); // valor na hora do pedido
    table.enu('situacao', ['pendente', 'pago', 'cancelado']).notNullable().defaultTo('pendente');
    table.timestamps(true, true);
  });

exports.down = (knex) => knex.schema.dropTableIfExists('pedidos');
