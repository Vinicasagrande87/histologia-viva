// Conteudo do atlas. Orgaos, laminas, contornos, textos e questoes sao dados: um orgao novo
// nao precisa de codigo novo.
exports.up = async (knex) => {
  await knex.schema.createTable('orgaos', (table) => {
    table.increments('id').primary();
    table.string('slug').notNullable().unique(); // endereco: /atlas/rim
    table.string('nome').notNullable();
    table.integer('ordem').notNullable().defaultTo(0);
    table.boolean('publicado').notNullable().defaultTo(false); // false = aparece como "em preparacao"
    table.timestamps(true, true);
  });

  // Toda imagem precisa de fonte, e toda fonte precisa de licenca registrada
  await knex.schema.createTable('fontes', (table) => {
    table.increments('id').primary();
    table.string('titulo').notNullable();
    table.string('autor').notNullable();
    table.string('licenca').notNullable(); // ex: "CC BY-SA 4.0"
    table.string('licenca_url');
    table.string('doi');
    table.string('url');
    table.timestamps(true, true);
  });

  await knex.schema.createTable('laminas', (table) => {
    table.increments('id').primary();
    table.integer('orgao_id').unsigned().notNullable().references('id').inTable('orgaos').onDelete('CASCADE');
    table.integer('fonte_id').unsigned().notNullable().references('id').inTable('fontes');
    table.enu('grupo', ['lamina', 'ultraestrutura']).notNullable().defaultTo('lamina');
    // Preenchido na versao alterada de uma preparacao: aponta para a normal, para comparar as duas
    table.integer('alterada_de').unsigned().references('id').inTable('laminas').onDelete('CASCADE');
    table.string('titulo').notNullable();
    table.text('descricao');
    table.string('coloracao');
    table.string('resolucao'); // como informado pela fonte
    table.string('arquivo').notNullable(); // nome dentro de back/conteudo
    table.integer('largura').notNullable(); // tamanho da imagem em pixels
    table.integer('altura').notNullable();
    table.integer('ordem').notNullable().defaultTo(0);
    table.timestamps(true, true);
    table.index(['orgao_id', 'grupo']);
  });

  await knex.schema.createTable('regioes', (table) => {
    table.increments('id').primary();
    table.integer('lamina_id').unsigned().notNullable().references('id').inTable('laminas').onDelete('CASCADE');
    table.string('nome').notNullable();
    table.text('descricao');
    // JSON [[x, y], ...] de 0 a 1, relativo a imagem: serve para qualquer tamanho
    table.text('pontos').notNullable();
    table.integer('ordem').notNullable().defaultTo(0);
    table.timestamps(true, true);
    table.index(['lamina_id']);
  });

  await knex.schema.createTable('questoes', (table) => {
    table.increments('id').primary();
    table.integer('orgao_id').unsigned().notNullable().references('id').inTable('orgaos').onDelete('CASCADE');
    table.integer('regiao_id').unsigned().notNullable().references('id').inTable('regioes').onDelete('CASCADE'); // resposta certa
    table.text('enunciado').notNullable();
    table.text('explicacao');
    table.integer('ordem').notNullable().defaultTo(0);
    table.timestamps(true, true);
  });

  // Etapas do Nefron vivo. A chave liga o texto ao trecho do desenho animado.
  await knex.schema.createTable('etapas_nefron', (table) => {
    table.increments('id').primary();
    table.integer('orgao_id').unsigned().notNullable().references('id').inTable('orgaos').onDelete('CASCADE');
    table
      .enu('chave', ['corpusculo', 'proximal', 'descendente', 'ascendente', 'distal', 'coletor'])
      .notNullable();
    table.string('nome').notNullable();
    table.text('texto').notNullable();
    table.integer('ordem').notNullable();
    table.unique(['orgao_id', 'chave']);
    table.timestamps(true, true);
  });
};

exports.down = async (knex) => {
  for (const tabela of ['etapas_nefron', 'questoes', 'regioes', 'laminas', 'fontes', 'orgaos']) await knex.schema.dropTableIfExists(tabela);
};
