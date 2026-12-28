// Usuarios: participantes, editores e administradores ficam na mesma tabela
exports.up = (knex) =>
  knex.schema.createTable('usuarios', (table) => {
    table.increments('id').primary();
    table.string('nome').notNullable();
    table.string('email').notNullable().unique(); // sempre em minusculas
    table.string('instituicao'); // opcional
    table.string('senha_hash'); // vazio = pre-cadastrado que ainda nao criou a senha
    table.enu('papel', ['participante', 'editor', 'administrador']).notNullable().defaultTo('participante');
    table.boolean('ativo').notNullable().defaultTo(true);
    // Vai dentro do JWT: somar 1 aqui invalida na hora todos os tokens ja emitidos para a pessoa
    table.integer('versao_token').notNullable().defaultTo(0);
    table.timestamp('excluido_em'); // conta excluida: dados pessoais ja foram apagados (LGPD)
    table.timestamps(true, true);
  });

exports.down = (knex) => knex.schema.dropTableIfExists('usuarios');
