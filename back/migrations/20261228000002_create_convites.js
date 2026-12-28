// Convites: link de uso unico para criar (ou redefinir) a senha. So o hash do token e guardado.
exports.up = (knex) =>
  knex.schema.createTable('convites', (table) => {
    table.increments('id').primary();
    table.integer('usuario_id').unsigned().notNullable().references('id').inTable('usuarios').onDelete('CASCADE');
    table.string('token_hash').notNullable().unique();
    table.timestamp('expira_em').notNullable();
    table.timestamp('usado_em');
    table.timestamps(true, true);
  });

exports.down = (knex) => knex.schema.dropTableIfExists('convites');
