// historico: quem fez o que. Guarda so os ids das pessoas, nunca nome ou e-mail, para que a
// exclusao de uma conta (LGPD) nao deixe dado pessoal para tras.
// tentativas_acesso: contagem usada pelo limite de tentativas de login e cadastro.
exports.up = async (knex) => {
  await knex.schema.createTable('historico', (table) => {
    table.increments('id').primary();
    table.integer('autor_id').unsigned().references('id').inTable('usuarios'); // vazio = sistema
    table.integer('usuario_id').unsigned().references('id').inTable('usuarios'); // pessoa afetada
    table.string('acao').notNullable(); // ex: "acesso.liberar"
    table.text('descricao').notNullable();
    table.timestamps(true, true);
  });
  await knex.schema.createTable('tentativas_acesso', (table) => {
    table.increments('id').primary();
    table.string('chave').notNullable();
    table.timestamp('criado_em').notNullable();
    table.index(['chave', 'criado_em']);
  });
};

exports.down = async (knex) => {
  await knex.schema.dropTableIfExists('tentativas_acesso');
  await knex.schema.dropTableIfExists('historico');
};
